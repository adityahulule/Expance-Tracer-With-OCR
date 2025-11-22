package com.expensetracker.service;

import com.expensetracker.model.Expense;
import com.expensetracker.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class ExpenseService {
    
    @Autowired
    private ExpenseRepository expenseRepository;
    
    @Autowired
    private OCRService ocrService;
    
    public List<Expense> getAllExpenses() {
        return expenseRepository.findAllOrderByDateDesc();
    }
    
    public Optional<Expense> getExpenseById(Long id) {
        return expenseRepository.findById(id);
    }
    
    public Expense createExpense(Expense expense) {
        return expenseRepository.save(expense);
    }
    
    public Expense createExpenseFromReceipt(MultipartFile file) throws Exception {
        try {
            // Extract data from receipt using OCR
            Map<String, Object> ocrData = ocrService.extractExpenseData(file);
            
            // Create expense from OCR data
            Expense expense = new Expense();
            
            if (ocrData.containsKey("description")) {
                expense.setDescription((String) ocrData.get("description"));
            } else {
                expense.setDescription("Expense from receipt - Please update details");
            }
            
            if (ocrData.containsKey("amount")) {
                Object amountObj = ocrData.get("amount");
                if (amountObj instanceof Number) {
                    expense.setAmount(BigDecimal.valueOf(((Number) amountObj).doubleValue()));
                } else {
                    // If amount not found, set to 0 - user can update later
                    expense.setAmount(BigDecimal.ZERO);
                }
            } else {
                // If amount not found, set to 0 - user can update later
                expense.setAmount(BigDecimal.ZERO);
            }
            
            if (ocrData.containsKey("merchantName")) {
                expense.setMerchantName((String) ocrData.get("merchantName"));
            }
            
            if (ocrData.containsKey("receiptPath")) {
                expense.setReceiptPath((String) ocrData.get("receiptPath"));
            }
            
            expense.setExpenseDate(LocalDateTime.now());
            
            return expenseRepository.save(expense);
        } catch (IOException e) {
            throw new IOException("Failed to process receipt file: " + e.getMessage(), e);
        } catch (Exception e) {
            throw new Exception("Failed to create expense from receipt: " + e.getMessage(), e);
        }
    }
    
    public Expense updateExpense(Long id, Expense expenseDetails) {
        Expense expense = expenseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Expense not found with id: " + id));
        
        expense.setDescription(expenseDetails.getDescription());
        expense.setAmount(expenseDetails.getAmount());
        expense.setCategory(expenseDetails.getCategory());
        expense.setExpenseDate(expenseDetails.getExpenseDate());
        expense.setMerchantName(expenseDetails.getMerchantName());
        
        return expenseRepository.save(expense);
    }
    
    public void deleteExpense(Long id) {
        Expense expense = expenseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Expense not found with id: " + id));
        expenseRepository.delete(expense);
    }
    
    public List<Expense> getExpensesByCategory(String category) {
        return expenseRepository.findByCategory(category);
    }
    
    public List<Expense> getExpensesByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return expenseRepository.findByExpenseDateBetween(startDate, endDate);
    }
    
    public BigDecimal getTotalExpenses() {
        BigDecimal total = expenseRepository.getTotalExpenses();
        return total != null ? total : BigDecimal.ZERO;
    }
}

