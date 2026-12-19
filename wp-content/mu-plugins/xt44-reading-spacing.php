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
		'.entry-content{font-size:18px}' .
		'.entry-content p,.entry-summary p,.wp-block-paragraph{line-height:1.7;margin-bottom:1.5rem}' .
		'.post-navigation,.navigation.post-navigation,.post-navigation .nav-links,.post-navigation .nav-previous,.post-navigation .nav-next{display:none !important}' .
		'.xt44-post-nav{margin-bottom:40px !important}' .
		'.xt-newsletter-cta{margin-top:72px !important}' .
		'.entry-content .wp-block-table,.entry-content figure.wp-block-table{overflow-x:auto;max-width:100%;margin:1.5rem 0}' .
		'.entry-content table{max-width:100%}' .
		'@media (max-width:767px){.xt-newsletter-cta{margin-top:56px !important}}' .
		'</style>' . "\n";
}, 30 );
