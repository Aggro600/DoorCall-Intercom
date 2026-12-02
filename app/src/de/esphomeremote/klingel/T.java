package de.esphomeremote.klingel;

import java.util.Locale;

/** Sprache der App (2026-12-02, GitHub-Issue #1): Deutsch, wenn das Gerät auf Deutsch steht, sonst Englisch. */
final class T {
    private T() {}

    static boolean de() { return "de".equals(Locale.getDefault().getLanguage()); }

    static String s(String de, String en) { return de() ? de : en; }
}
