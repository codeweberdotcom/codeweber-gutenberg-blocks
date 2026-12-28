<?php
/**
 * Swiper Block - Server-side render
 * 
 * @package CodeWeber Gutenberg Blocks
 * 
 * @var array    $attributes Block attributes.
 * @var string   $content    Block default content.
 * @var WP_Block $block      Block instance.
 */

if (!defined('ABSPATH')) {
	exit;
}

// Get attributes
$swiperMargin = isset($attributes['swiperMargin']) ? $attributes['swiperMargin'] : '30';
$swiperNav = isset($attributes['swiperNav']) ? (bool) $attributes['swiperNav'] : true;
$swiperDots = isset($attributes['swiperDots']) ? (bool) $attributes['swiperDots'] : true;
$swiperItemsXl = isset($attributes['swiperItemsXl']) ? $attributes['swiperItemsXl'] : '3';
$swiperItemsMd = isset($attributes['swiperItemsMd']) ? $attributes['swiperItemsMd'] : '2';
$swiperItemsXs = isset($attributes['swiperItemsXs']) ? $attributes['swiperItemsXs'] : '1';
$swiperItems = isset($attributes['swiperItems']) ? $attributes['swiperItems'] : '3';
$swiperItemsSm = isset($attributes['swiperItemsSm']) ? $attributes['swiperItemsSm'] : '';
$swiperItemsLg = isset($attributes['swiperItemsLg']) ? $attributes['swiperItemsLg'] : '';
$swiperItemsXxl = isset($attributes['swiperItemsXxl']) ? $attributes['swiperItemsXxl'] : '';
$swiperItemsXxxl = isset($attributes['swiperItemsXxxl']) ? $attributes['swiperItemsXxxl'] : '';
$swiperRows = isset($attributes['swiperRows']) ? $attributes['swiperRows'] : '1';
$swiperFill = (isset($attributes['swiperFill']) && $attributes['swiperFill'] === 'column') ? 'column' : 'row';
$swiperRowsXs = isset($attributes['swiperRowsXs']) ? $attributes['swiperRowsXs'] : '';
$swiperRowsSm = isset($attributes['swiperRowsSm']) ? $attributes['swiperRowsSm'] : '';
$swiperRowsMd = isset($attributes['swiperRowsMd']) ? $attributes['swiperRowsMd'] : '';
$swiperRowsLg = isset($attributes['swiperRowsLg']) ? $attributes['swiperRowsLg'] : '';
$swiperRowsXl = isset($attributes['swiperRowsXl']) ? $attributes['swiperRowsXl'] : '';
$swiperRowsXxl = isset($attributes['swiperRowsXxl']) ? $attributes['swiperRowsXxl'] : '';
$swiperRowsXxxl = isset($attributes['swiperRowsXxxl']) ? $attributes['swiperRowsXxxl'] : '';
$swiperEffect = isset($attributes['swiperEffect']) ? $attributes['swiperEffect'] : 'slide';
$swiperSpeed = isset($attributes['swiperSpeed']) ? (int) $attributes['swiperSpeed'] : 500;
$swiperLoop = isset($attributes['swiperLoop']) ? (bool) $attributes['swiperLoop'] : false;
$swiperAutoplay = isset($attributes['swiperAutoplay']) ? (bool) $attributes['swiperAutoplay'] : false;
$swiperAutoplayTime = isset($attributes['swiperAutoplayTime']) ? (int) $attributes['swiperAutoplayTime'] : 5000;
$swiperPauseOnHover = ! empty($attributes['swiperPauseOnHover']);
$swiperContainerType = isset($attributes['swiperContainerType']) ? $attributes['swiperContainerType'] : '';
$swiperItemsAuto = isset($attributes['swiperItemsAuto']) ? (bool) $attributes['swiperItemsAuto'] : false;
$swiperAutoHeight = isset($attributes['swiperAutoHeight']) ? (bool) $attributes['swiperAutoHeight'] : false;
$swiperCentered = isset($attributes['swiperCentered']) ? (bool) $attributes['swiperCentered'] : false;
$swiperDrag = isset($attributes['swiperDrag']) ? (bool) $attributes['swiperDrag'] : true;
$swiperWatchOverflow = isset($attributes['swiperWatchOverflow']) ? (bool) $attributes['swiperWatchOverflow'] : false;
$swiperUpdateResize = isset($attributes['swiperUpdateResize']) ? (bool) $attributes['swiperUpdateResize'] : true;
$swiperReverse = isset($attributes['swiperReverse']) ? (bool) $attributes['swiperReverse'] : false;
$swiperNavStyle = isset($attributes['swiperNavStyle']) ? $attributes['swiperNavStyle'] : 'nav-dark';
$swiperNavPosition = isset($attributes['swiperNavPosition']) ? $attributes['swiperNavPosition'] : '';
$swiperDotsStyle = isset($attributes['swiperDotsStyle']) ? $attributes['swiperDotsStyle'] : 'dots-over';
$swiperClass = isset($attributes['swiperClass']) ? $attributes['swiperClass'] : '';
$swiperId = isset($attributes['swiperId']) ? $attributes['swiperId'] : '';
$swiperData = isset($attributes['swiperData']) ? $attributes['swiperData'] : '';
$anchor = isset($attributes['anchor']) ? trim((string) $attributes['anchor']) : '';

// Build container classes
$containerClasses = ['swiper-container', 'mb-10'];
if ($swiperContainerType) {
	$containerClasses[] = $swiperContainerType;
}
if ($swiperNavStyle) {
	$containerClasses[] = $swiperNavStyle;
}
if ($swiperNavPosition) {
	$containerClasses[] = $swiperNavPosition;
}
if ($swiperDotsStyle) {
	$containerClasses[] = $swiperDotsStyle;
}
if ($swiperClass) {
	$containerClasses[] = $swiperClass;
}

// Build data attributes
$dataAttrs = [];
$dataAttrs['data-margin'] = esc_attr($swiperMargin);
$dataAttrs['data-nav'] = $swiperNav ? 'true' : 'false';
$dataAttrs['data-dots'] = $swiperDots ? 'true' : 'false';
$dataAttrs['data-items-auto'] = $swiperItemsAuto ? 'true' : 'false';
// Items per view are ignored when Auto Width is enabled.
if (!$swiperItemsAuto) {
	$dataAttrs['data-items-xl'] = esc_attr($swiperItemsXl);
	$dataAttrs['data-items-md'] = esc_attr($swiperItemsMd);
	$dataAttrs['data-items-xs'] = esc_attr($swiperItemsXs);
	$dataAttrs['data-items'] = esc_attr($swiperItems);
	if ($swiperItemsSm) {
		$dataAttrs['data-items-sm'] = esc_attr($swiperItemsSm);
	}
	if ($swiperItemsLg) {
		$dataAttrs['data-items-lg'] = esc_attr($swiperItemsLg);
	}
	if ($swiperItemsXxl) {
		$dataAttrs['data-items-xxl'] = esc_attr($swiperItemsXxl);
	}
	if ($swiperItemsXxxl) {
		$dataAttrs['data-items-xxxl'] = esc_attr($swiperItemsXxxl);
	}
}
// Grid (multi-row) — only emit when base rows > 1 so single-row blocks
// keep identical markup. Mirrors getSwiperDataAttributes() in JS.
if ((int) $swiperRows > 1) {
	$dataAttrs['data-rows'] = esc_attr($swiperRows);
	$dataAttrs['data-fill'] = esc_attr($swiperFill);
	if ($swiperRowsXs) {
		$dataAttrs['data-rows-xs'] = esc_attr($swiperRowsXs);
	}
	if ($swiperRowsSm) {
		$dataAttrs['data-rows-sm'] = esc_attr($swiperRowsSm);
	}
	if ($swiperRowsMd) {
		$dataAttrs['data-rows-md'] = esc_attr($swiperRowsMd);
	}
	if ($swiperRowsLg) {
		$dataAttrs['data-rows-lg'] = esc_attr($swiperRowsLg);
	}
	if ($swiperRowsXl) {
		$dataAttrs['data-rows-xl'] = esc_attr($swiperRowsXl);
	}
	if ($swiperRowsXxl) {
		$dataAttrs['data-rows-xxl'] = esc_attr($swiperRowsXxl);
	}
	if ($swiperRowsXxxl) {
		$dataAttrs['data-rows-xxxl'] = esc_attr($swiperRowsXxxl);
	}
}
if ($swiperEffect) {
	$dataAttrs['data-effect'] = esc_attr($swiperEffect);
}
$dataAttrs['data-speed'] = esc_attr($swiperSpeed);
$dataAttrs['data-loop'] = $swiperLoop ? 'true' : 'false';
$dataAttrs['data-centered'] = $swiperCentered ? 'true' : 'false';
$dataAttrs['data-autoheight'] = $swiperAutoHeight ? 'true' : 'false';
$dataAttrs['data-watchoverflow'] = $swiperWatchOverflow ? 'true' : 'false';
$dataAttrs['data-resizeupdate'] = $swiperUpdateResize ? 'true' : 'false';
$dataAttrs['data-drag'] = $swiperDrag ? 'true' : 'false';
$dataAttrs['data-reverse'] = $swiperReverse ? 'true' : 'false';
$dataAttrs['data-autoplay'] = $swiperAutoplay ? 'true' : 'false';
if ($swiperAutoplay) {
	$dataAttrs['data-autoplaytime'] = esc_attr($swiperAutoplayTime);
	if ($swiperPauseOnHover) {
		$dataAttrs['data-autoplay-pause'] = 'true';
	}
}

// Build wrapper attributes
$wrapperAttrs = 'class="' . esc_attr(implode(' ', $containerClasses)) . '"';
$swiper_id = $anchor ?: $swiperId;
if ($swiper_id) {
	$wrapperAttrs .= ' id="' . esc_attr($swiper_id) . '"';
}
if ($swiperData) {
	$wrapperAttrs .= ' data-codeweber="' . esc_attr($swiperData) . '"';
}
foreach ($dataAttrs as $key => $value) {
	$wrapperAttrs .= ' ' . esc_attr($key) . '="' . esc_attr($value) . '"';
}
?>

<div <?php echo $wrapperAttrs; ?>>
	<div class="swiper">
		<div class="swiper-wrapper">
			<?php
			// Render inner blocks and wrap each in swiper-slide
			if (!empty($block->parsed_block['innerBlocks'])) {
				foreach ($block->parsed_block['innerBlocks'] as $innerBlock) {
					echo '<div class="swiper-slide">';
					echo render_block($innerBlock);
					echo '</div>';
				}
			} elseif (!empty($content)) {
				// Fallback: if innerBlocks not available, try to parse content
				// This handles cases where content is saved but innerBlocks structure is missing
				$parsed_blocks = parse_blocks($content);
				foreach ($parsed_blocks as $parsed_block) {
					if (!empty($parsed_block['blockName'])) {
						echo '<div class="swiper-slide">';
						echo render_block($parsed_block);
						echo '</div>';
					}
				}
			}
			?>
		</div>
	</div>
</div>
