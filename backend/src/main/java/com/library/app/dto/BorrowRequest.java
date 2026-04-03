package com.library.app.dto;

public class BorrowRequest {
    private int days; // How many days they want to keep the book
    
    public int getDays() { return days; }
    public void setDays(int days) { this.days = days; }
}
