<?php
/**
 * Shared front-end content styles: title clamp, reading spacing, table
 * overflow, newsletter clearance and hiding the duplicate post navigation.
 */
add_action( 'wp_head', function () {
	echo '<style id="xt44-title-clamp">' .
		'.wp-site-blocks .post-title h1,.post-hero-section .entry-title,.single-entry .entry-title{font-size:clamp(1.75rem, 3vw, 3rem) !important;line-height:1.15}' .
		'</style>' . "\n";
	echo '<style id="xt44-reading-spacing">' .
		':root{color-scheme:only light}' .
		'.entry-content{font-size:18px}' .
		'.single-post .theme-toggle-44xtools{display:none !important}' .
		'.entry-content p,.entry-summary p,.wp-block-paragraph{line-height:1.7;margin-bottom:1.5rem}' .
		'.post-navigation,.navigation.post-navigation,.post-navigation .nav-links,.post-navigation .nav-previous,.post-navigation .nav-next{display:none !important}' .
		'.single-post .post-navigation,.single-post .nav-previous,.single-post .nav-next{display:none !important}' .
		'.xt-newsletter-cta{margin-top:72px !important}' .
		'.entry-content .wp-block-table,.entry-content figure.wp-block-table{overflow-x:auto;max-width:100%;margin:1.5rem 0}' .
		'.entry-content table{max-width:100%}' .
		'.entry-content video,.entry-content .wp-block-video video{max-width:100%;height:auto;display:block;border-radius:8px}' .
		'.entry-content figure.wp-block-video{max-width:100%}' .
		'@media (max-width:767px){.xt-newsletter-cta{margin-top:56px !important}}' .
		'</style>' . "\n";
	echo '<style id="xt44-mobile-type">' .
		'@media (max-width:768px){body{font-size:1.25rem !important;line-height:1.6 !important}}' .
		'</style>' . "\n";
	echo '<style id="xt44-light-text">' .
		'html:not([data-theme=dark]) .site-main h1,html:not([data-theme=dark]) .site-main h2,html:not([data-theme=dark]) .site-main h3,html:not([data-theme=dark]) .site-main h4,html:not([data-theme=dark]) .site-main p,html:not([data-theme=dark]) .site-main li,html:not([data-theme=dark]) .site-main figcaption{color:#111111 !important;opacity:1 !important}' .
		'html:not([data-theme=dark]) .entry-meta,html:not([data-theme=dark]) .entry-meta *{color:#475569 !important;opacity:1 !important}' .
		'</style>' . "\n";
}, 30 );
