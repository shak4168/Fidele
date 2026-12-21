package org.choji.fidele_web.attendance.entity;

public enum SessionStatus {
    OPEN("열림"),
    CLOSED("마감");

    private final String label;
    SessionStatus(String label) { this.label = label; }
    public String getLabel() { return label; }
}