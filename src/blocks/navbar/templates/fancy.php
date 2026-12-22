<?php
/**
 * Navbar Block - Fancy template (no Redux, no topbar).
 * Layout: model 4 = right nav, model 5 = center nav.
 *
 * @package CodeWeber Gutenberg Blocks
 * @var string $home_link     Home URL.
 * @var string $logo_variant     Logo variant for get_custom_logo_type.
 * @var string $logo_mobile      Mobile logo variant.
 * @var string $logo_brand_class Logo wrapper class (navbar-brand + optional w-*).
 * @var string $logo_custom_html  Custom HTML after logo link (when enabled and not empty).
 * @var string $menu_loc        Menu theme_location.
 * @var int|string $menu_obj  Explicit menu id, wins over the location.
 * @var bool   $center_nav      Nav center (true) or right (false).
 * @var int    $menu_depth      Menu depth.
 * @var string $wrapper_class   Header wrapper classes.
 * @var string $nav_class       Nav classes.
 * @var string $offcanvas_class              Offcanvas theme class.
 * @var string $navbar_collapse_wrapper_class Center bar classes (bg-light/dark, navbar-light/dark) for fancy.
 * @var string $navbar_other_inner_blocks    Rendered inner blocks for navbar-other (header-widgets etc.).
 * @var bool   $for_editor_preview           True when rendering for editor preview (placeholder for InnerBlocks).
 */
if (!defined('ABSPATH')) {
	exit;
}
$navbar_other_class = $center_nav ? 'navbar-other w-100 d-flex ms-auto' : 'navbar-other ms-' . $cw_bp . '-4';
$walker = class_exists('WP_Bootstrap_Navwalker') ? new WP_Bootstrap_Navwalker() : null;
$logo_fn = function_exists('get_custom_logo_type') ? 'get_custom_logo_type' : null;
$logo_fb = has_custom_logo() ? get_custom_logo() : '<span class="site-title">' . esc_html(get_bloginfo('name')) . '</span>';
?>
<header class="<?php echo esc_attr($wrapper_class); ?>"<?php if (!empty($block_id_attr)) { echo ' id="' . esc_attr($block_id_attr) . '"'; } ?>>
	<nav class="navbar navbar-expand-<?php echo esc_attr($cw_bp); ?> fancy <?php echo esc_attr($nav_class); ?>">
		<div class="container">
			<div class="navbar-collapse-wrapper d-flex flex-row flex-nowrap w-100 justify-content-between align-items-center <?php echo esc_attr($navbar_collapse_wrapper_class ?: 'bg-light navbar-light'); ?>">
				<div class="<?php echo esc_attr($logo_brand_class); ?>">
					<a href="<?php echo esc_url($home_link); ?>"><?php echo $logo_fn ? $logo_fn($logo_variant) : $logo_fb; ?></a><?php if (!empty($logo_custom_html)) { echo wp_kses_post($logo_custom_html); } ?>
					<?php if (is_active_sidebar('header-widget-1')) { dynamic_sidebar('header-widget-1'); } ?>
				</div>
				<div class="navbar-collapse offcanvas offcanvas-nav offcanvas-start <?php echo esc_attr($offcanvas_class); ?>">
					<div class="offcanvas-header d-<?php echo esc_attr($cw_bp); ?>-none">
						<a href="<?php echo esc_url($home_link); ?>"><?php echo $logo_fn ? $logo_fn($logo_mobile) : $logo_fb; ?></a>
						<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
					</div>
					<div class="offcanvas-body ms-<?php echo esc_attr($cw_bp); ?>-auto d-flex flex-column h-100">
						<div class="d-none d-<?php echo esc_attr($cw_bp); ?>-flex align-items-center">
						<?php
						wp_nav_menu([
							'menu' => $menu_obj,
							'theme_location' => $menu_loc,
							'depth'          => $menu_depth,
							'container'      => '',
							'menu_class'     => 'navbar-nav',
							'fallback_cb'    => $walker ? 'WP_Bootstrap_Navwalker::fallback' : 'wp_page_menu',
							'walker'         => $walker,
						]);
						?>
						</div>
						<?php
						if (class_exists('CodeWeber_Menu_Collapse_Walker')) :
							$_collapse_theme = (strpos($offcanvas_class, 'dark') !== false) ? 'navbar-dark' : 'navbar-light';
							wp_nav_menu([
								'menu'  => $menu_obj,
								'theme_location'  => $menu_loc,
								'depth'           => $menu_depth,
								'container'       => 'nav',
								'container_class' => 'navbar-vertical menu-collapse-nav d-' . $cw_bp . '-none ' . $_collapse_theme,
								'container_id'    => 'offcanvas-collapse-nav',
								'menu_class'      => 'navbar-nav',
								'walker'          => new CodeWeber_Menu_Collapse_Walker(),
								'wrapper_id'      => 'offcanvas-collapse-nav',
								'instance_suffix' => 'offcanvas',
							]);
						endif;
						?>
						<?php if (!empty($offcanvas_info_in_nav_html)) { ?>
						<div class="offcanvas-footer d-<?php echo esc_attr($cw_bp); ?>-none">
							<div><?php echo $offcanvas_info_in_nav_html; ?></div>
						</div>
						<?php } ?>
					</div>
				</div>
				<div class="<?php echo esc_attr($navbar_other_class); ?>">
					<ul class="navbar-nav flex-row align-items-center ms-auto">
						<?php if (!empty($for_editor_preview)) { ?>
							<li class="nav-item">
								<div id="navbar-other-innerblocks" class="navbar-other-innerblocks-slot d-flex align-items-center" style="pointer-events:auto;min-height:40px;min-width:120px;border:1px dashed rgba(0,0,0,.2);border-radius:4px"></div>
							</li>
						<?php } elseif (!empty($navbar_other_inner_blocks)) { ?>
							<?php echo $navbar_other_inner_blocks; ?>
						<?php } ?>
						<li class="nav-item d-<?php echo esc_attr($cw_bp); ?>-none">
							<button class="hamburger offcanvas-nav-btn" aria-label="<?php esc_attr_e('Menu', 'codeweber-gutenberg-blocks'); ?>"><span></span></button>
						</li>
					</ul>
				</div>
			</div>
		</div>
	</nav>
	<?php if (!empty($after_nav_html)) { echo $after_nav_html; } ?>
</header>
