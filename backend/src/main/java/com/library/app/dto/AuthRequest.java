package com.library.app.dto;

public class AuthRequest {
    private String name;
    private String email;
    private String password;
    private Integer membershipMonths; // Used during registration
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public Integer getMembershipMonths() { return membershipMonths; }
    public void setMembershipMonths(Integer membershipMonths) { this.membershipMonths = membershipMonths; }
}
