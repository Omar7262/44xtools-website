<?php
/**
 * Consistent reading spacing for paragraphs in posts and pages, and hide the
 * plain unboxed previous/next links so only the styled navigation shows.
 */
add_action( 'wp_head', function () {
	echo '<style id="xt44-reading-spacing">' .
		'.entry-content p,.entry-summary p,.wp-block-paragraph{line-height:1.7;margin-bottom:1.5rem}' .
		'.post-navigation,.navigation.post-navigation,.post-navigation .nav-links,.post-navigation .nav-previous,.post-navigation .nav-next{display:none !important}' .
		'</style>' . "\n";
}, 30 );
