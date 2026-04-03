package com.library.app.controllers;

import com.library.app.models.Book;
import com.library.app.repositories.BookRepository;
import com.library.app.repositories.BorrowRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/books")
public class BookController {

    @Autowired
    BookRepository bookRepository;
    
    @Autowired
    BorrowRecordRepository borrowRecordRepository;

    @GetMapping
    public List<Book> getAllBooks(@RequestParam(required = false) String category,
                                  @RequestParam(required = false) String status,
                                  @RequestParam(required = false) String name,
                                  @RequestParam(required = false) String author) {
        if (category != null) return bookRepository.findByCategoryContainingIgnoreCase(category);
        if (status != null) return bookRepository.findByStatus(status.toUpperCase());
        if (name != null) return bookRepository.findByTitleContainingIgnoreCase(name);
        if (author != null) return bookRepository.findByAuthorContainingIgnoreCase(author);
        return bookRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addBook(@RequestBody Book book) {
        bookRepository.save(book);
        return ResponseEntity.ok("Book added successfully");
    }

    // 9) Get details of which category books are read by most users (in percentage for reporting)
    @GetMapping("/report/category-popularity")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MEMBER')")
    public ResponseEntity<?> getCategoryPopularity() {
        List<Map<String, Object>> data = borrowRecordRepository.findCategoryPopularity();
        
        long totalRecords = data.stream().mapToLong(row -> ((Number) row.get("count")).longValue()).sum();
        
        List<Map<String, Object>> result = data.stream().map(row -> {
            long count = ((Number) row.get("count")).longValue();
            double percentage = totalRecords == 0 ? 0 : (double) count / totalRecords * 100;
            return Map.of(
                "category", row.get("category"),
                "count", count,
                "percentage", Math.round(percentage * 100.0) / 100.0
            );
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }
}
