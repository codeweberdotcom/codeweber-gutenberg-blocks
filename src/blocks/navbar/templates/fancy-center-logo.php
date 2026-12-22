<?php
/**
 * Navbar Block - Fancy center logo template (no Redux, no topbar).
 * No InnerBlocks — logo between two menus only.
 *
 * @package CodeWeber Gutenberg Blocks
 * @var string $home_link     Home URL.
 * @var string $logo_variant     Logo variant for get_custom_logo_type (desktop).
 * @var string $logo_mobile      Mobile logo variant.
 * @var string $logo_brand_class Logo wrapper class (navbar-brand + optional w-*).
 * @var string $logo_custom_html  Custom HTML after logo link (when enabled and not empty).
 * @var string $menu_loc      Menu theme_location (left).
 * @var int|string $menu_obj  Explicit menu id (left), wins over the location.
 * @var string $menu_loc1     Menu theme_location (right).
 * @var int|string $menu_obj1 Explicit menu id (right), wins over the location.
 * @var int    $menu_depth    Menu depth.
 * @var string $wrapper_class Header wrapper classes.
 * @var string $nav_class     Nav classes.
 * @var string $offcanvas_class              Offcanvas theme class.
 * @var string $navbar_collapse_wrapper_class Center bar classes (bg-light/dark etc.) for fancy.
 */
if (!defined('ABSPATH')) {
	exit;
}
$walker = class_exists('WP_Bootstrap_Navwalker') ? new WP_Bootstrap_Navwalker() : null;
$logo_fn = function_exists('get_custom_logo_type') ? 'get_custom_logo_type' : null;
$logo_fb = has_custom_logo() ? get_custom_logo() : '<span class="site-title">' . esc_html(get_bloginfo('name')) . '</span>';
$btn_close_class = (isset($offcanvas_class) && strpos($offcanvas_class, 'dark') !== false) ? 'btn-close btn-close-white' : 'btn-close';
?>
<header class="<?php echo esc_attr($wrapper_class); ?>"<?php if (!empty($block_id_attr)) { echo ' id="' . esc_attr($block_id_attr) . '"'; } ?>>
	<nav class="navbar navbar-expand-<?php echo esc_attr($cw_bp); ?> fancy center-logo <?php echo esc_attr($nav_class); ?>">
		<div class="container">
			<div class="navbar-collapse-wrapper d-<?php echo esc_attr($cw_bp); ?>-flex flex-row flex-nowrap w-100 justify-content-between align-items-center <?php echo esc_attr($navbar_collapse_wrapper_class ?: 'bg-light navbar-light'); ?>">
				<div class="d-flex flex-row w-100 justify-content-between align-items-center d-<?php echo esc_attr($cw_bp); ?>-none">
					<div class="<?php echo esc_attr($logo_brand_class); ?>">
						<a href="<?php echo esc_url($home_link); ?>"><?php echo $logo_fn ? $logo_fn($logo_variant) : $logo_fb; ?></a><?php if (!empty($logo_custom_html)) { echo wp_kses_post($logo_custom_html); } ?>
						<?php if (is_active_sidebar('header-widget-1')) { dynamic_sidebar('header-widget-1'); } ?>
					</div>
					<div class="navbar-other ms-auto">
						<ul class="navbar-nav flex-row align-items-center">
							<li class="nav-item d-<?php echo esc_attr($cw_bp); ?>-none">
								<button class="hamburger offcanvas-nav-btn" aria-label="<?php esc_attr_e('Menu', 'codeweber-gutenberg-blocks'); ?>"><span></span></button>
							</li>
						</ul>
					</div>
				</div>
				<div class="navbar-collapse-inner d-flex flex-row align-items-center w-100 mt-0">
					<div class="navbar-collapse offcanvas offcanvas-nav offcanvas-start <?php echo esc_attr($offcanvas_class); ?>">
						<div class="offcanvas-header mx-<?php echo esc_attr($cw_bp); ?>-auto order-0 order-<?php echo esc_attr($cw_bp); ?>-1 d-<?php echo esc_attr($cw_bp); ?>-flex px-<?php echo esc_attr($cw_bp); ?>-15">
							<a href="<?php echo esc_url($home_link); ?>" class="transition-none d-none d-<?php echo esc_attr($cw_bp); ?>-flex"><?php echo $logo_fn ? $logo_fn($logo_variant) : $logo_fb; ?></a>
							<a href="<?php echo esc_url($home_link); ?>" class="d-<?php echo esc_attr($cw_bp); ?>-none transition-none"><?php echo $logo_fn ? $logo_fn($logo_mobile) : $logo_fb; ?></a>
							<?php if (is_active_sidebar('header-widget-1')) { dynamic_sidebar('header-widget-1'); } ?>
							<button type="button" class="<?php echo esc_attr($btn_close_class); ?> d-<?php echo esc_attr($cw_bp); ?>-none" data-bs-dismiss="offcanvas" aria-label="<?php esc_attr_e('Close', 'codeweber-gutenberg-blocks'); ?>"></button>
						</div>
						<div class="w-100 order-1 order-<?php echo esc_attr($cw_bp); ?>-0 d-<?php echo esc_attr($cw_bp); ?>-flex">
							<div class="d-none d-<?php echo esc_attr($cw_bp); ?>-flex align-items-center">
							<?php
							wp_nav_menu([
								'menu' => $menu_obj,
								'theme_location' => $menu_loc,
								'depth'          => $menu_depth,
								'container'      => '',
								'menu_class'     => 'navbar-nav ms-' . $cw_bp . '-auto',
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
									'container_id'    => 'offcanvas-collapse-nav-left',
									'menu_class'      => 'navbar-nav',
									'walker'          => new CodeWeber_Menu_Collapse_Walker(),
									'wrapper_id'      => 'offcanvas-collapse-nav-left',
									'instance_suffix' => 'offcanvas-left',
								]);
							endif;
							?>
						</div>
						<div class="w-100 order-3 order-<?php echo esc_attr($cw_bp); ?>-2 d-<?php echo esc_attr($cw_bp); ?>-flex">
							<div class="d-none d-<?php echo esc_attr($cw_bp); ?>-flex align-items-center">
							<?php
							wp_nav_menu([
								'menu' => $menu_obj1,
								'theme_location' => $menu_loc1,
								'depth'          => $menu_depth,
								'container'      => '',
								'menu_class'     => 'navbar-nav me-' . $cw_bp . '-auto',
								'fallback_cb'    => $walker ? 'WP_Bootstrap_Navwalker::fallback' : 'wp_page_menu',
								'walker'         => $walker,
							]);
							?>
							</div>
							<?php
							if (class_exists('CodeWeber_Menu_Collapse_Walker')) :
								$_collapse_theme = isset($_collapse_theme) ? $_collapse_theme : ((strpos($offcanvas_class, 'dark') !== false) ? 'navbar-dark' : 'navbar-light');
								wp_nav_menu([
									'menu'  => $menu_obj1,
									'theme_location'  => $menu_loc1,
									'depth'           => $menu_depth,
									'container'       => 'nav',
									'container_class' => 'navbar-vertical menu-collapse-nav d-' . $cw_bp . '-none ' . $_collapse_theme,
									'container_id'    => 'offcanvas-collapse-nav-right',
									'menu_class'      => 'navbar-nav',
									'walker'          => new CodeWeber_Menu_Collapse_Walker(),
									'wrapper_id'      => 'offcanvas-collapse-nav-right',
									'instance_suffix' => 'offcanvas-right',
								]);
							endif;
							?>
						</div>
						<div class="offcanvas-body order-4 mt-auto d-<?php echo esc_attr($cw_bp); ?>-none">
							<?php if (!empty($offcanvas_info_in_nav_html)) { ?>
							<div class="offcanvas-footer">
								<div><?php echo $offcanvas_info_in_nav_html; ?></div>
							</div>
							<?php } ?>
						</div>
					</div>
				</div>
			</div>
		</div>
	</nav>
	<?php if (!empty($after_nav_html)) { echo $after_nav_html; } ?>
</header>
