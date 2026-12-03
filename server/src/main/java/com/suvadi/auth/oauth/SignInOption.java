package com.suvadi.auth.oauth;

/** What the browser needs to draw a sign-in button: a label, and the URL that starts the flow. */
public record SignInOption(String id, String label, String startUrl) {
}
