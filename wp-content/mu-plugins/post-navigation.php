<?php
/**
 * Post navigation cleanup.
 *
 * The Previous/Next post boxes were replaced by a single "Read more" link in
 * the exported pages, so the custom adjacent-post navigation is no longer
 * rendered. Kadence's built-in navigation is hidden as well to avoid bringing
 * the duplicate block back on future exports.
 */
add_filter( 'kadence_post_layout', function ( $layout ) {
	$layout['navigation'] = 'hide';
	return $layout;
}, 20 );
