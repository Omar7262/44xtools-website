<?php
function xt44_post_nav_html( $post_id ) {
	global $post;

	$target = get_post( $post_id );
	if ( ! $target || 'post' !== $target->post_type ) {
		return '';
	}

	$original = $post;
	$post     = $target;
	$previous = get_previous_post();
	$next     = get_next_post();
	$post     = $original;

	if ( ! $previous && ! $next ) {
		return '';
	}

	$style = '<style id="xt44-post-nav-css">' .
		'.xt44-post-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:34px 0 10px;padding-top:24px;border-top:1px solid #e2e8f0}' .
		'.xt44-post-nav.is-single{grid-template-columns:1fr}' .
		'.xt44-post-nav__item{display:flex;flex-direction:column;gap:6px;min-height:76px;padding:14px 16px;border:1px solid #d9e2ef;border-radius:12px;background:#fff;color:#0a1f41;text-decoration:none;box-shadow:0 4px 14px rgba(10,31,65,.06)}' .
		'.xt44-post-nav__item:hover,.xt44-post-nav__item:focus{border-color:#38bdf8;box-shadow:0 8px 22px rgba(14,165,233,.16);color:#0a1f41}' .
		'.xt44-post-nav__next{text-align:right;align-items:flex-end}' .
		'.xt44-post-nav.is-single .xt44-post-nav__next{text-align:left;align-items:flex-start}' .
		'.xt44-post-nav__label{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#0284c7}' .
		'.xt44-post-nav__title{font-size:15px;line-height:1.35;font-weight:600}' .
		'html[data-theme="dark"] .xt44-post-nav{border-top-color:#334155}' .
		'html[data-theme="dark"] .xt44-post-nav__item{border-color:#334155;background:#111c2e;color:#f1f5f9;box-shadow:0 4px 14px rgba(0,0,0,.24)}' .
		'html[data-theme="dark"] .xt44-post-nav__item:hover,html[data-theme="dark"] .xt44-post-nav__item:focus{border-color:#38bdf8;color:#fff}' .
		'html[data-theme="dark"] .xt44-post-nav__label{color:#7dd3fc}' .
		'@media (max-width:600px){.xt44-post-nav{grid-template-columns:1fr;gap:10px;margin:28px 0 8px}.xt44-post-nav__item{min-height:64px;padding:12px 14px}.xt44-post-nav__next,.xt44-post-nav.is-single .xt44-post-nav__next{text-align:left;align-items:flex-start}}' .
		'</style>';

	$single = ( ! $previous || ! $next ) ? ' is-single' : '';
	$html   = $style . '<nav class="xt44-post-nav' . $single . '" aria-label="Post navigation">';

	if ( $previous ) {
		$html .= '<a class="xt44-post-nav__item xt44-post-nav__prev" href="' . esc_url( wp_make_link_relative( get_permalink( $previous ) ) ) . '">' .
			'<span class="xt44-post-nav__label"><span aria-hidden="true">←</span> Previous Post</span>' .
			'<span class="xt44-post-nav__title">' . esc_html( get_the_title( $previous ) ) . '</span>' .
			'</a>';
	}

	if ( $next ) {
		$html .= '<a class="xt44-post-nav__item xt44-post-nav__next" href="' . esc_url( wp_make_link_relative( get_permalink( $next ) ) ) . '">' .
			'<span class="xt44-post-nav__label">Next Post <span aria-hidden="true">→</span></span>' .
			'<span class="xt44-post-nav__title">' . esc_html( get_the_title( $next ) ) . '</span>' .
			'</a>';
	}

	return $html . '</nav>';
}

add_filter( 'the_content', function ( $content ) {
	if ( ! is_singular( 'post' ) || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}
	if ( false !== strpos( $content, 'xt44-post-nav' ) ) {
		return $content;
	}
	return $content . xt44_post_nav_html( get_the_ID() );
}, 20 );
