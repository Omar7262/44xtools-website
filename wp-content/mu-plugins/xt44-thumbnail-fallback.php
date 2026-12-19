<?php
/**
 * Fallback thumbnails for posts without a featured image.
 *
 * Order: first image in the post content, then a YouTube video thumbnail,
 * then a blank gradient placeholder.
 */
function xt44_fallback_thumbnail_markup( $post_id ) {
	$post = get_post( $post_id );
	if ( ! $post ) {
		return '';
	}

	$content    = $post->post_content;
	$candidates = array();

	if ( preg_match( '/<img[^>]+src=["\']([^"\']+)/i', $content, $match ) ) {
		$candidates[] = $match[1];
	}
	if ( preg_match( '/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i', $content, $match ) ) {
		$candidates[] = 'https://i.ytimg.com/vi/' . $match[1] . '/hqdefault.jpg';
	}

	$src = '';
	foreach ( $candidates as $candidate ) {
		if ( 0 === strpos( $candidate, home_url() ) ) {
			$relative = wp_make_link_relative( $candidate );
			if ( ! file_exists( ABSPATH . ltrim( $relative, '/' ) ) ) {
				continue;
			}
		}
		$src = $candidate;
		break;
	}

	if ( $src ) {
		$relative = ( 0 === strpos( $src, home_url() ) ) ? wp_make_link_relative( $src ) : $src;
		return '<img src="' . esc_url( $relative ) . '" class="attachment-medium_large size-medium_large wp-post-image" alt="' . esc_attr( get_the_title( $post_id ) ) . '" loading="lazy" decoding="async">';
	}

	return '<div class="xt44-thumb-placeholder" style="width:100%;height:100%;min-height:120px;background:linear-gradient(135deg,#dbeafe,#93c5fd)"></div>';
}

add_action( 'kadence_loop_entry_thumbnail', function () {
	if ( is_singular() || post_password_required() ) {
		return;
	}
	if ( ! post_type_supports( get_post_type(), 'thumbnail' ) || has_post_thumbnail() ) {
		return;
	}
	echo '<a aria-hidden="true" tabindex="-1" role="presentation" class="post-thumbnail kadence-thumbnail-ratio-2-3" href="' . esc_url( get_permalink() ) . '" aria-label="' . esc_attr( get_the_title() ) . '">';
	echo '<div class="post-thumbnail-inner">' . xt44_fallback_thumbnail_markup( get_the_ID() ) . '</div>';
	echo '</a>';
}, 5 );
