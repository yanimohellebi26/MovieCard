/**
 * New accounts are closed: the confirmation e-mail does not lead back to the site yet, and
 * nothing here needs an account. SIGNUP_OPEN=true opens the form again.
 */
export const isSignupOpen = (): boolean => process.env.SIGNUP_OPEN?.trim() === "true"
