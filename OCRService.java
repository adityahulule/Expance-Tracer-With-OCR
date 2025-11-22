package com.expensetracker.service;

import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class OCRService {
    
    private final Tesseract tesseract;
    private static final String UPLOAD_DIR = "uploads/receipts/";
    
    private boolean tesseractAvailable = false;
    
    public OCRService() {
        this.tesseract = new Tesseract();
        // Set Tesseract data path (adjust based on your installation)
        // For Windows, you might need to set: tesseract.setDatapath("C:/Program Files/Tesseract-OCR/tessdata");
        // For Linux/Mac: tesseract.setDatapath("/usr/share/tesseract-ocr/tessdata");
        try {
            // Try to auto-detect or use default
            tesseract.setLanguage("eng");
            
            // Try to set datapath for Windows (common installation path)
            String os = System.getProperty("os.name").toLowerCase();
            if (os.contains("win")) {
                String[] possiblePaths = {
                    "C:/Program Files/Tesseract-OCR/tessdata",
                    "C:/Program Files (x86)/Tesseract-OCR/tessdata"
                };
                for (String path : possiblePaths) {
                    File tessDataPath = new File(path);
                    if (tessDataPath.exists()) {
                        tesseract.setDatapath(path);
                        break;
                    }
                }
            }
            
            tesseractAvailable = true;
        } catch (Exception e) {
            System.err.println("Warning: Could not initialize Tesseract. OCR may not work properly.");
            System.err.println("Error: " + e.getMessage());
            System.err.println("Please install Tesseract OCR or the receipt upload will save the file without OCR processing.");
            tesseractAvailable = false;
        }
        
        // Create upload directory if it doesn't exist
        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
        } catch (IOException e) {
            System.err.println("Warning: Could not create upload directory: " + e.getMessage());
        }
    }
    
    public Map<String, Object> extractExpenseData(MultipartFile file) throws IOException {
        // Save uploaded file temporarily
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.contains(".") 
            ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
            : ".jpg";
        
        String tempFileName = "temp_" + System.currentTimeMillis() + fileExtension;
        Path tempFilePath = Paths.get(UPLOAD_DIR + tempFileName);
        
        Map<String, Object> expenseData = new HashMap<>();
        
        try {
            // Save file
            Files.write(tempFilePath, file.getBytes());
            
            // Save file permanently with a better name
            String permanentFileName = "receipt_" + System.currentTimeMillis() + fileExtension;
            Path permanentPath = Paths.get(UPLOAD_DIR + permanentFileName);
            Files.move(tempFilePath, permanentPath);
            
            expenseData.put("receiptPath", permanentPath.toString());
            
            // Try to perform OCR if Tesseract is available
            if (tesseractAvailable) {
                try {
                    String ocrText = tesseract.doOCR(new File(permanentPath.toString()));
                    expenseData.put("ocrText", ocrText);
                    
                    // Extract expense information from OCR text
                    Map<String, Object> parsedData = parseOCRText(ocrText);
                    expenseData.putAll(parsedData);
                } catch (TesseractException e) {
                    System.err.println("OCR processing failed: " + e.getMessage());
                    expenseData.put("ocrError", "OCR processing failed. Please enter expense details manually.");
                    // Don't throw - allow file to be saved without OCR
                } catch (Exception e) {
                    System.err.println("Unexpected error during OCR: " + e.getMessage());
                    expenseData.put("ocrError", "OCR processing failed. Please enter expense details manually.");
                }
            } else {
                expenseData.put("ocrError", "Tesseract OCR is not installed. Please enter expense details manually.");
            }
            
            return expenseData;
        } catch (IOException e) {
            // Clean up temp file on error
            try {
                Files.deleteIfExists(tempFilePath);
            } catch (IOException ex) {
                // Ignore cleanup errors
            }
            throw new IOException("Failed to save uploaded file: " + e.getMessage(), e);
        }
    }
    
    private Map<String, Object> parseOCRText(String ocrText) {
        Map<String, Object> data = new HashMap<>();
        
        // Extract amount (look for currency patterns)
        Pattern amountPattern = Pattern.compile("(?:\\$|USD|EUR|€|£|Rs\\.?|INR|₹)\\s*([0-9]+(?:\\.[0-9]{2})?)", Pattern.CASE_INSENSITIVE);
        Matcher amountMatcher = amountPattern.matcher(ocrText);
        if (amountMatcher.find()) {
            try {
                double amount = Double.parseDouble(amountMatcher.group(1));
                data.put("amount", amount);
            } catch (NumberFormatException e) {
                // Ignore
            }
        }
        
        // Extract date (look for date patterns)
        Pattern datePattern = Pattern.compile("(\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4})|(\\d{4}[/-]\\d{1,2}[/-]\\d{1,2})");
        Matcher dateMatcher = datePattern.matcher(ocrText);
        if (dateMatcher.find()) {
            data.put("date", dateMatcher.group());
        }
        
        // Extract merchant name (usually first line or after certain keywords)
        String[] lines = ocrText.split("\n");
        if (lines.length > 0) {
            String firstLine = lines[0].trim();
            if (firstLine.length() > 3 && firstLine.length() < 50) {
                data.put("merchantName", firstLine);
            }
        }
        
        // Extract description (first few meaningful lines)
        StringBuilder description = new StringBuilder();
        for (int i = 0; i < Math.min(3, lines.length); i++) {
            String line = lines[i].trim();
            if (line.length() > 0 && !line.matches(".*\\d{4}[/-]\\d{1,2}[/-]\\d{1,2}.*")) {
                if (description.length() > 0) description.append(" ");
                description.append(line);
            }
        }
        if (description.length() > 0) {
            data.put("description", description.toString());
        }
        
        return data;
    }
}

