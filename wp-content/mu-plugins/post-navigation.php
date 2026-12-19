<?php
/**
 * Post navigation cleanup.
 *
 * Kadence's built-in Previous/Next navigation is hidden and replaced by a
 * single "Browse more articles" link at the end of every post.
 */
add_filter( 'kadence_post_layout', function ( $layout ) {
	$layout['navigation'] = 'hide';
	return $layout;
}, 20 );

add_filter( 'the_content', function ( $content ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}
	if ( false !== strpos( $content, 'xt44-browse-articles' ) ) {
		return $content;
	}
	return $content . '<p class="xt44-browse-articles" style="margin-top:28px"><a href="/blog/" style="display:inline-block;font-weight:700;color:#0284c7;text-decoration:underline;text-underline-offset:3px">Browse more articles</a></p>';
}, 20 );
