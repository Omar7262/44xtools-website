<?php
/**
 * Placeholder for posts without a featured image.
 *
 * Never borrows an image from the post content - if no featured image is set,
 * the card shows the neutral gradient placeholder instead of a random image.
 */
add_filter( 'render_block', function ( $block_content, $block ) {
	if ( ! is_front_page() || 'core/post-featured-image' !== $block['blockName'] || '' !== trim( $block_content ) ) {
		return $block_content;
	}
	$placeholder = '<div class="xt44-thumb-placeholder" style="width:100%;aspect-ratio:16/9;border-radius:8px;background:linear-gradient(135deg,#dbeafe,#93c5fd)"></div>';
	return '<figure class="wp-block-post-featured-image">' . $placeholder . '</figure>';
}, 10, 2 );
