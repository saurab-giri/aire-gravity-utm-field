jQuery(document).ready(function($) {
    // Helper functions for cookies
    function setCookie(name, value, days) {
        let expires = "";
        if (days) {
            const date = new Date();
            date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
            expires = "; expires=" + date.toUTCString();
        }
        document.cookie = name + "=" + (value || "") + expires + "; path=/";
    }

    function getCookie(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') {
                c = c.substring(1, c.length);
            }
            if (c.indexOf(nameEQ) === 0) {
                return c.substring(nameEQ.length, c.length);
            }
        }
        return null;
    }

    // Function to populate UTM fields
    function populateUtmFields() {
        const params = new URLSearchParams(window.location.search);
        const utmParams = {};
        params.forEach(function(value, key) {
            utmParams[key] = decodeURIComponent(value).replace(/[\W_]+/g, ' ').trim();
        });

        const utmFieldMap = {
            'utm_source': 'input_10',
            'utm_medium': 'input_11',
            'utm_term': 'input_12',
            'utm_campaign': 'input_13',
            'utm_content': 'input_14',
        };

        Object.keys(utmFieldMap).forEach(function(key) {
            const $input = jQuery('input[name="' + utmFieldMap[key] + '"]');
            if ($input.length && utmParams[key]) {
                $input.val(utmParams[key]);
            }
        });
    }

    // Function to store UTM parameters in cookies
    function storeUtmInCookies() {
        const params = new URLSearchParams(window.location.search);
        const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
        let hasUtm = false;

        // Check if URL has UTM parameters
        utmKeys.forEach(function(key) {
            if (params.has(key)) {
                hasUtm = true;
                const value = decodeURIComponent(params.get(key)).replace(/[\W_]+/g, ' ').trim();
                setCookie(key, value, 1); // Store for 1 day
            }
        });

        // If URL had UTM parameters, populate fields immediately
        if (hasUtm) {
            populateUtmFields();
        }
    }

    // Function to append UTM parameters to the URL (from cookies if needed)
    function appendUtmParameters() {
        const currentUrl = window.location.href;
        const url = new URL(currentUrl);
        let searchParams = new URLSearchParams(url.search);

        // Check if URL already has UTM parameters
        const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
        let hasUtm = false;
        utmKeys.forEach(function(key) {
            if (searchParams.has(key)) {
                hasUtm = true;
            }
        });

        // If no UTM parameters in URL, try to get from cookies
        if (!hasUtm) {
            utmKeys.forEach(function(key) {
                const cookieValue = getCookie(key);
                if (cookieValue) {
                    searchParams.set(key, cookieValue);
                }
            });

            // If cookies had UTM parameters, update the URL
            if (searchParams.toString()) {
                url.search = searchParams.toString();
                const newUrl = url.toString();
                window.history.pushState({}, '', newUrl);
            }
        }

        // Populate fields with updated URL
        populateUtmFields();
    }

    // Run on page load: store UTM parameters if present
    storeUtmInCookies();

    // Add click handler for "Enquire" button
    $('.btn').on('click', function(e) {
        e.preventDefault(); // Prevent default anchor behavior
        appendUtmParameters();

        // Scroll to form section
        const formSection = $('#enquire'); 
        if (formSection.length) {
            $('html, body').animate({
                scrollTop: formSection.offset().top
            }, 500);
        }
    });
});