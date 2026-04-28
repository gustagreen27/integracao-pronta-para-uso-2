// Global window properties used by the header component
// Adapted from PHP header.php

declare global {
  interface Window {
    // Login state
    IS_LOGGED: boolean
    USER_LOGGED_IN: boolean
    isLoggedIn: () => boolean
    
    // Header/Chrome control
    RG_NO_CHROME: boolean
    RG_SKIP_BODY_PADDING: boolean
    
    // VSC browser extension compatibility
    VSC?: {
      inIframe?: () => boolean
    }
  }
}

export {}
