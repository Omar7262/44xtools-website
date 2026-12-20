<?php
/**
 * About page fixes: remove broken characters, hide "Our Story",
 * keep text readable in both light and dark modes.
 */
add_filter(
	'the_content',
	function ( $content ) {
		if ( ! is_page( 2769 ) ) {
			return $content;
		}
		$content = str_replace( "\xE2\x80&#8221;", '&#8221; ', $content );
		return str_replace( "\xEF\xBF\xBD", '', $content );
	},
	99
);

add_action(
	'wp_head',
	function () {
		if ( ! is_page( 2769 ) ) {
			return;
		}
		echo "<style id='xt44-about-fixes'>
#post-2769 .kt-adv-heading2769_06e16c-a4{display:none!important}
#post-2769 .kt-adv-heading2769_1da311-d6,
#post-2769 .kt-adv-heading2769_aboutcopy-01{color:inherit!important}
html:not([data-theme='dark']) #post-2769 .kt-adv-heading2769_1da311-d6{color:#000!important}
html:not([data-theme='dark']) #post-2769 .kt-adv-heading2769_aboutcopy-01{color:#000!important}
#post-2769 .kt-adv-heading2769_aboutcopy-01{font-size:20px!important;line-height:1.65!important;font-weight:700!important}
@media (max-width:767px){#post-2769 .kt-adv-heading2769_aboutcopy-01{font-size:18px!important}}
html:not([data-theme='dark']) #post-2769 .kb-row-layout-id2769_48e736-70 .kt-adv-heading2769_feb1d5-aa,
html:not([data-theme='dark']) #post-2769 .kb-row-layout-id2769_48e736-70 .kt-adv-heading2769_6d3f1b-c6{color:#000!important}
html[data-theme='dark'] #post-2769 .kb-row-layout-id2769_48e736-70 .kt-adv-heading2769_feb1d5-aa,
html[data-theme='dark'] #post-2769 .kb-row-layout-id2769_48e736-70 .kt-adv-heading2769_6d3f1b-c6{color:#f1f5f9!important}
</style>";
	},
	99
);
