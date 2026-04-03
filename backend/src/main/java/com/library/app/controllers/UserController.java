package com.library.app.controllers;

import com.library.app.dto.BorrowRequest;
import com.library.app.dto.UserProfileDto;
import com.library.app.models.Book;
import com.library.app.models.BorrowRecord;
import com.library.app.models.User;
import com.library.app.repositories.BookRepository;
import com.library.app.repositories.BorrowRecordRepository;
import com.library.app.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    BookRepository bookRepository;

    @Autowired
    BorrowRecordRepository borrowRecordRepository;

    // 1) Get list of all users with details
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // 8) Get specific user details with books read by that user earlier and current book
    @GetMapping("/{id}/history")
    @PreAuthorize("hasRole('ADMIN') or principal.id == #id")
    public ResponseEntity<?> getUserHistory(@PathVariable Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        
        List<BorrowRecord> currentBooks = borrowRecordRepository.findByUserIdAndStatus(id, "ACTIVE");
        List<BorrowRecord> pastBooks = borrowRecordRepository.findByUserIdAndStatus(id, "RETURNED");
        
        return ResponseEntity.ok(new UserProfileDto(user, currentBooks, pastBooks));
    }

    // 6) Check/Update user membership validity
    @PutMapping("/{id}/membership")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> extendMembership(@PathVariable Long id, @RequestBody BorrowRequest req) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        
        LocalDateTime expiry = user.getMembershipExpiry();
        if (expiry == null || expiry.isBefore(LocalDateTime.now())) {
            user.setMembershipExpiry(LocalDateTime.now().plusMonths(req.getDays())); // Reusing days as months for simplicity
        } else {
            user.setMembershipExpiry(expiry.plusMonths(req.getDays()));
        }
        
        user.setRole("MEMBER"); // Upgrade role if GUEST
        userRepository.save(user);

        return ResponseEntity.ok("Membership updated successfully till " + user.getMembershipExpiry());
    }

    // 7) Complex logic: Before letting user take book, check membership
    @PostMapping("/{userId}/borrow/{bookId}")
    @PreAuthorize("hasRole('ADMIN') or principal.id == #userId")
    public ResponseEntity<?> borrowBook(@PathVariable Long userId, @PathVariable Long bookId, @RequestBody BorrowRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Book book = bookRepository.findById(bookId).orElseThrow(() -> new RuntimeException("Book not found"));

        if (!"AVAILABLE".equals(book.getStatus())) {
            return ResponseEntity.badRequest().body("Book is currently not available.");
        }

        if (user.getMembershipExpiry() == null || user.getMembershipExpiry().isBefore(LocalDateTime.now())) {
            // Complex requirement 7: checking and showing specific message
            return ResponseEntity.badRequest().body("Library membership expired or not active. Please renew.");
        }

        // Create transaction, update book status
        BorrowRecord record = new BorrowRecord();
        record.setUser(user);
        record.setBook(book);
        record.setDueDate(LocalDateTime.now().plusDays(req.getDays()));
        record.setStatus("ACTIVE");

        book.setStatus("BORROWED");
        bookRepository.save(book);
        borrowRecordRepository.save(record);

        return ResponseEntity.ok("Book borrowed successfully until " + record.getDueDate());
    }

    // 5) Update book status once user takes or returns book (return endpoint)
    @PostMapping("/{userId}/return/{bookId}")
    @PreAuthorize("hasRole('ADMIN') or principal.id == #userId")
    public ResponseEntity<?> returnBook(@PathVariable Long userId, @PathVariable Long bookId) {
        List<BorrowRecord> records = borrowRecordRepository.findByUserIdAndStatus(userId, "ACTIVE");
        
        BorrowRecord targetRecord = records.stream()
            .filter(r -> r.getBook().getId().equals(bookId))
            .findFirst()
            .orElseThrow(() -> new RuntimeException("Active borrow record not found"));

        targetRecord.setStatus("RETURNED");
        targetRecord.setReturnedAt(LocalDateTime.now());
        borrowRecordRepository.save(targetRecord);

        Book book = targetRecord.getBook();
        book.setStatus("AVAILABLE");
        bookRepository.save(book);

        return ResponseEntity.ok("Book returned successfully!");
    }
}
