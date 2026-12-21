package org.choji.fidele_web.attendance.entity;

public enum CheckMethod {
    QR("QR"),
    MANUAL("수동");

    private final String label;
    CheckMethod(String label) { this.label = label; }
    public String getLabel() { return label; }
}