// ISNI Validator JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('ISNI Validator loaded');
    
    // Force font loading and refresh
    if ('fonts' in document) {
        document.fonts.ready.then(function() {
            console.log('Fonts loaded');
            // Force reflow to apply new fonts
            document.body.style.fontFamily = document.body.style.fontFamily;
        });
    }
    
    // Automatic formatting and validation for ISNI input
    const isniInput = document.getElementById('isni-input');
    const checkDigitInfo = document.getElementById('check-digit-info');
    
    isniInput.addEventListener('input', function(e) {
        let value = e.target.value;
        
        // Allow only digits and X/x
        value = value.replace(/[^0-9Xx]/g, '');
        
        // Format as ISNI (0000-0000-0000-0000)
        if (value.length > 0) {
            // Split into groups of 4 characters
            let formatted = '';
            for (let i = 0; i < value.length && i < 16; i++) {
                if (i > 0 && i % 4 === 0) {
                    formatted += '-';
                }
                formatted += value[i];
            }
            value = formatted;
        }
        
        e.target.value = value;
        
        // Auto-validate on input
        validateISNI();
    });
});

// ISNI validation function
function validateISNI() {
    const input = document.getElementById('isni-input');
    const checkDigitInfo = document.getElementById('check-digit-info');
    const isni = input.value.trim();
    
    // Reset input styling
    input.className = '';
    checkDigitInfo.textContent = '';
    checkDigitInfo.className = 'check-digit-info';
    
    if (!isni) {
        return;
    }
    
    // Check ISNI format
    const validationResult = validateISNIFormat(isni);
    
    // Only show validation results if the input is complete (16 characters)
    if (validationResult.isComplete) {
        if (validationResult.isValid) {
            input.classList.add('valid');
        } else {
            input.classList.add('invalid');
            if (validationResult.expectedCheckDigit) {
                checkDigitInfo.textContent = `Expected: ${validationResult.expectedCheckDigit}`;
                checkDigitInfo.className = 'check-digit-info show';
            }
        }
    }
}

// ISNI format validation function
function validateISNIFormat(isni) {
    // Regular expression for ISNI: 15 digits + 1 digit or X, separated by hyphens
    const isniRegex = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/;
    
    if (!isniRegex.test(isni)) {
        return { isValid: false, isComplete: false };
    }
    
    // Remove hyphens for check digit validation
    const digits = isni.replace(/-/g, '');
    
    // Check that it's 16 characters (15 digits + 1 digit or X)
    if (digits.length !== 16) {
        return { isValid: false, isComplete: false };
    }
    
    // Calculate expected check digit
    const expectedCheckDigit = generateCheckDigit(digits.substring(0, 15));
    const actualCheckDigit = digits[15].toUpperCase();
    
    // Check control sum using MOD 11-2 algorithm
    const isValid = expectedCheckDigit === actualCheckDigit;
    
    return {
        isValid: isValid,
        isComplete: true,
        expectedCheckDigit: isValid ? null : expectedCheckDigit
    };
}

// Check digit generation function (based on Java code)
function generateCheckDigit(baseDigits) {
    let total = 0;
    
    for (let i = 0; i < baseDigits.length; i++) {
        const digit = parseInt(baseDigits[i]);
        total = (total + digit) * 2;
    }
    
    const remainder = total % 11;
    const result = (12 - remainder) % 11;
    
    return result === 10 ? "X" : result.toString();
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateISNI,
        validateISNIFormat,
        generateCheckDigit
    };
}

