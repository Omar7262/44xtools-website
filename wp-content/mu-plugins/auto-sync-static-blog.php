<?php
function xt44_sync_static_blog_card( $post_id ) {
	$path = ABSPATH . 'blog/index.html';
	if ( ! file_exists( $path ) ) {
		return;
	}
	$html = file_get_contents( $path );
	if ( false === $html || false !== strpos( $html, 'post-' . $post_id ) ) {
		return;
	}

	$card = '';
	if ( preg_match( '/<li class="entry-list-item">\s*<article[^>]*post-3202[\s\S]*?<\/li>/', $html, $match ) ) {
		$card = $match[0];
	} elseif ( preg_match( '/<li class="entry-list-item">[\s\S]*?<\/li>/', $html, $match ) ) {
		$card = $match[0];
	}
	if ( '' === $card ) {
		return;
	}

	$url   = esc_url( wp_make_link_relative( get_permalink( $post_id ) ) );
	$title = esc_html( get_the_title( $post_id ) );
	$iso   = esc_attr( get_post_time( 'c', true, $post_id ) );
	$human = esc_html( get_the_date( 'F j, Y', $post_id ) );

	$card = preg_replace( '/post-\d+/', 'post-' . $post_id, $card );
	$card = preg_replace( '/(class="post-thumbnail[^"]*"[^>]*href=")[^"]+(")/', '${1}' . $url . '${2}', $card, 1 );
	$card = preg_replace( '/(<h2 class="entry-title"><a href=")[^"]+(")/', '${1}' . $url . '${2}', $card, 1 );
	$card = preg_replace( '/(<h2 class="entry-title"><a[^>]*>).*?(<\/a>)/', '${1}' . $title . '${2}', $card, 1 );
	$card = preg_replace( '/datetime="[^"]*"/', 'datetime="' . $iso . '"', $card );
	$card = preg_replace( '/(<time[^>]*>)[^<]*(<\/time>)/', '${1}' . $human . '${2}', $card );

	$categories = get_the_category( $post_id );
	if ( ! empty( $categories ) ) {
		$card = preg_replace( '/category-[a-z0-9-]+/', 'category-' . sanitize_html_class( $categories[0]->slug ), $card, 1 );
	}

	$image_html = '';
	$thumb_id   = get_post_thumbnail_id( $post_id );
	if ( $thumb_id ) {
		$image = wp_get_attachment_image_src( $thumb_id, 'medium_large' );
		if ( $image ) {
			$alt        = esc_attr( get_post_meta( $thumb_id, '_wp_attachment_image_alt', true ) );
			$image_html = '<img width="' . (int) $image[1] . '" height="' . (int) $image[2] . '" src="' . esc_url( wp_make_link_relative( $image[0] ) ) . '" class="attachment-medium_large size-medium_large wp-post-image" alt="' . $alt . '" decoding="async">';
		}
	}
	if ( '' === $image_html ) {
		$content = get_post_field( 'post_content', $post_id );
		if ( preg_match( '/<img[^>]+src=["\']([^"\']+)/i', $content, $match ) ) {
			$src        = $match[1];
			$rel        = 0 === strpos( $src, home_url() ) ? wp_make_link_relative( $src ) : $src;
			$image_html = '<img src="' . esc_url( $rel ) . '" class="attachment-medium_large size-medium_large wp-post-image" alt="' . esc_attr( get_the_title( $post_id ) ) . '" decoding="async">';
		}
	}
	if ( '' === $image_html ) {
		$image_html = '<div class="xt44-thumb-placeholder" style="width:100%;height:100%;background:linear-gradient(135deg,#dbeafe,#93c5fd)"></div>';
	}
	if ( preg_match( '/<img[^>]*wp-post-image[^>]*>/', $card ) ) {
		$card = preg_replace( '/<img[^>]*wp-post-image[^>]*>/', $image_html, $card, 1 );
	} else {
		$card = preg_replace( '/(<div class="post-thumbnail-inner">)[\s\S]*?(<\/div>)/', '${1}' . $image_html . '${2}', $card, 1 );
	}

	if ( preg_match( '/<ul id="archive-container"[^>]*>/', $html, $container ) ) {
		$html = str_replace( $container[0], $container[0] . $card, $html );
		file_put_contents( $path, $html );
	}
}

function xt44_sync_static_blog_post( $post_id ) {
	$post = get_post( $post_id );
	if ( ! $post || 'post' !== $post->post_type || 'publish' !== $post->post_status ) {
		return;
	}
	$slug = $post->post_name ? $post->post_name : sanitize_title( $post->post_title );
	if ( '' === $slug ) {
		return;
	}
	$post_path = ABSPATH . $slug . '/index.html';
	if ( ! file_exists( $post_path ) ) {
		$response = wp_remote_get( get_permalink( $post_id ), array( 'timeout' => 20 ) );
		if ( ! is_wp_error( $response ) && 200 === wp_remote_retrieve_response_code( $response ) ) {
			$body = wp_remote_retrieve_body( $response );
			$body = str_replace( untrailingslashit( home_url() ), '', $body );
			wp_mkdir_p( dirname( $post_path ) );
			file_put_contents( $post_path, $body );
		}
	}
	xt44_sync_static_blog_card( $post_id );
}

add_action( 'transition_post_status', function ( $new_status, $old_status, $post ) {
	if ( 'publish' === $new_status && 'publish' !== $old_status ) {
		xt44_sync_static_blog_post( $post->ID );
	}
}, 20, 3 );
