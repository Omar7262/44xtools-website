<?php
add_filter( 'render_block', function ( $block_content, $block ) {
	if ( ! is_front_page() || 'core/post-featured-image' !== $block['blockName'] || '' !== trim( $block_content ) ) {
		return $block_content;
	}
	$post_id = isset( $block['attrs']['postId'] ) ? (int) $block['attrs']['postId'] : get_the_ID();
	$post    = $post_id ? get_post( $post_id ) : null;
	if ( ! $post ) {
		return $block_content;
	}
	$image_html = '';
	if ( preg_match( '/<img[^>]+src=["\']([^"\']+)/i', $post->post_content, $match ) ) {
		$src        = $match[1];
		$rel        = 0 === strpos( $src, home_url() ) ? wp_make_link_relative( $src ) : $src;
		$image_html = '<img src="' . esc_url( $rel ) . '" class="attachment-post-thumbnail size-post-thumbnail wp-post-image" alt="' . esc_attr( get_the_title( $post_id ) ) . '" style="border-radius:8px;aspect-ratio:16/9;width:100%;object-fit:cover;">';
	} else {
		$image_html = '<div class="xt44-thumb-placeholder" style="width:100%;aspect-ratio:16/9;border-radius:8px;background:linear-gradient(135deg,#dbeafe,#93c5fd)"></div>';
	}
	return '<figure class="wp-block-post-featured-image">' . $image_html . '</figure>';
}, 10, 2 );
