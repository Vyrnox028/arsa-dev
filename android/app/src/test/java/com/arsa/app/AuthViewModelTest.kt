package com.arsa.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AuthViewModelTest {

    @Test
    fun testUsernameValidation_validUsername_returnsTrue() {
        val username = "calligraphy_pro"
        val isValid = username.length >= 3 && username.all { it.isLetterOrDigit() || it == '_' }
        assertTrue(isValid)
    }

    @Test
    fun testEmailValidation_validEmail_returnsTrue() {
        val email = "creator@arsa.art"
        val isValid = email.contains("@") && email.contains(".")
        assertTrue(isValid)
    }

    @Test
    fun testBookPageReordering() {
        val pages = mutableListOf("Cover", "Page 1", "Page 2", "Back")
        val moved = pages.removeAt(2)
        pages.add(1, moved)
        assertEquals("Page 2", pages[1])
    }
}
