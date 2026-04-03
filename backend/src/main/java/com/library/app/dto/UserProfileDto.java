package com.library.app.dto;

import com.library.app.models.BorrowRecord;
import com.library.app.models.User;
import java.util.List;

public class UserProfileDto {
    private User user;
    private List<BorrowRecord> currentBooks;
    private List<BorrowRecord> pastBooks;

    public UserProfileDto(User user, List<BorrowRecord> currentBooks, List<BorrowRecord> pastBooks) {
        this.user = user;
        this.currentBooks = currentBooks;
        this.pastBooks = pastBooks;
    }
    
    public User getUser() { return user; }
    public List<BorrowRecord> getCurrentBooks() { return currentBooks; }
    public List<BorrowRecord> getPastBooks() { return pastBooks; }
}
