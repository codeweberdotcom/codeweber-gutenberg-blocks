/**
 * Search Block - Sidebar
 *
 */

import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, TextControl } from '@wordpress/components';
import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { IconColorControl } from '../../components/icon-color/IconColorControl';
import { PostTypesChecklist } from '../../components/post-types-checklist/PostTypesChecklist';
import { TaxonomiesChecklist } from '../../components/taxonomies-checklist/TaxonomiesChecklist';

const EXCLUDED_POST_TYPES = [
	'attachment',
	'wp_block',
	'wp_template',
	'wp_template_part',
	'wp_navigation',
	'nav_menu_item',
	'wp_global_styles',
	'wp_font_family',
	'wp_font_face',
	'html_blocks',
	'modal',
	'header',
	'footer',
	'page-header',
	'codeweber_form',
	'cw_image_hotspot',
];

const EXCLUDED_NAME_PATTERNS = [
	'элементы меню', 'меню навигации', 'глобальные стили', 'семейства шрифтов',
	'гарнитуры шрифта', 'хедер', 'футер', 'заголовки', 'page header', 'page headers',
	'модальные окна', 'modal', 'html блоки', 'html blocks', 'rm content editor',
	'content editor', 'формы', 'forms', 'image hotspot', 'image hotspots', 'hotspot', 'hotspots',
];

export const SearchSidebar = ({ attributes, setAttributes }) => {
	const {
		blockClass,
		blockId,
		displayType,
		dropdownMinWidth,
		placeholder,
		postsPerPage,
		postTypes,
		searchContent,
		showExcerpt,
		taxonomy,
		term,
		includeTaxonomies,
		searchTaxonomies,
		showTaxonomyPostType,
		formId,
		formClass,
		iconColor,
	} = attributes;

	const [postTypeOptions, setPostTypeOptions] = useState([]);
	const [postTypesLoading, setPostTypesLoading] = useState(true);

	useEffect(() => {
		// Use PHP-passed list (all public CPT from theme/active theme) if available
		if (typeof window.cwgbSearchPostTypes !== 'undefined' && window.cwgbSearchPostTypes.postTypes?.length) {
			setPostTypeOptions(window.cwgbSearchPostTypes.postTypes);
			setPostTypesLoading(false);
			return;
		}
		const fetchPostTypes = async () => {
			try {
				const types = await apiFetch({ path: '/wp/v2/types' });
				const options = Object.keys(types)
					.filter((key) => {
						if (EXCLUDED_POST_TYPES.includes(key)) return false;
						const typeName = (types[key].name || '').toLowerCase();
						if (EXCLUDED_NAME_PATTERNS.some((p) => typeName.includes(p.toLowerCase()))) return false;
						return true;
					})
					.map((key) => ({
						label: types[key].name || key,
						value: key,
					}));
				setPostTypeOptions(options.length ? options : [{ label: 'Post', value: 'post' }]);
			} catch (e) {
				setPostTypeOptions([{ label: 'Post', value: 'post' }]);
			}
			setPostTypesLoading(false);
		};
		fetchPostTypes();
	}, []);

	return (
		<>
			<PanelBody title={__('Block Settings', 'codeweber-gutenberg-blocks')} initialOpen={true}>
				<TextControl
					label={__('Block Class', 'codeweber-gutenberg-blocks')}
					value={blockClass || ''}
					onChange={(value) => setAttributes({ blockClass: value })}
				/>
				<TextControl
					label={__('Block ID', 'codeweber-gutenberg-blocks')}
					value={blockId || ''}
					onChange={(value) => setAttributes({ blockId: (value || '').replace(/^#/, '').trim() })}
				/>
			</PanelBody>
			<PanelBody title={__('Search form', 'codeweber-gutenberg-blocks')} initialOpen={true}>
				<SelectControl
					label={__('Display type', 'codeweber-gutenberg-blocks')}
					value={displayType || 'form'}
					options={[
						{ value: 'form', label: __('Form (inline)', 'codeweber-gutenberg-blocks') },
						{ value: 'inline', label: __('Inline', 'codeweber-gutenberg-blocks') },
						{ value: 'dropdown', label: __('Dropdown (no button)', 'codeweber-gutenberg-blocks') },
					]}
					onChange={(value) => setAttributes({ displayType: value })}
				/>
				{displayType === 'dropdown' && (
					<IconColorControl
						value={iconColor}
						onChange={(value) => setAttributes({ iconColor: value })}
					/>
				)}
				{displayType === 'dropdown' && (
					<TextControl
						label={__('Dropdown min width', 'codeweber-gutenberg-blocks')}
						value={dropdownMinWidth ?? '320'}
						help={__('e.g. 320, 320px, 20rem. Default: 320px', 'codeweber-gutenberg-blocks')}
						onChange={(value) => setAttributes({ dropdownMinWidth: value || '320' })}
					/>
				)}
				<TextControl
					label={__('Placeholder', 'codeweber-gutenberg-blocks')}
					value={placeholder || ''}
					help={__('Leave empty to use “Type keyword” (translatable in Loco).', 'codeweber-gutenberg-blocks')}
					onChange={(value) => setAttributes({ placeholder: value })}
				/>
				<TextControl
					label={__('Posts per page', 'codeweber-gutenberg-blocks')}
					value={postsPerPage || '8'}
					onChange={(value) => setAttributes({ postsPerPage: value })}
				/>
				<PostTypesChecklist
					value={postTypes}
					options={postTypesLoading ? [] : postTypeOptions}
					onChange={(value) => setAttributes({ postTypes: value })}
				/>
				<SelectControl
					label={__('Search content', 'codeweber-gutenberg-blocks')}
					value={searchContent || 'false'}
					options={[
						{ value: 'false', label: __('No', 'codeweber-gutenberg-blocks') },
						{ value: 'true', label: __('Yes', 'codeweber-gutenberg-blocks') },
					]}
					onChange={(value) => setAttributes({ searchContent: value })}
				/>
				<SelectControl
					label={__('Show excerpt', 'codeweber-gutenberg-blocks')}
					value={showExcerpt || 'false'}
					options={[
						{ value: 'false', label: __('No', 'codeweber-gutenberg-blocks') },
						{ value: 'true', label: __('Yes', 'codeweber-gutenberg-blocks') },
					]}
					onChange={(value) => setAttributes({ showExcerpt: value })}
				/>
				<TextControl
					label={__('Taxonomy', 'codeweber-gutenberg-blocks')}
					value={taxonomy || ''}
					help={__('e.g. category, post_tag', 'codeweber-gutenberg-blocks')}
					onChange={(value) => setAttributes({ taxonomy: value })}
				/>
				<TextControl
					label={__('Term slug', 'codeweber-gutenberg-blocks')}
					value={term || ''}
					onChange={(value) => setAttributes({ term: value })}
				/>
				<SelectControl
					label={__('Include taxonomies', 'codeweber-gutenberg-blocks')}
					value={includeTaxonomies || 'false'}
					options={[
						{ value: 'false', label: __('No', 'codeweber-gutenberg-blocks') },
						{ value: 'true', label: __('Yes', 'codeweber-gutenberg-blocks') },
					]}
					onChange={(value) => setAttributes({ includeTaxonomies: value })}
				/>
				{includeTaxonomies === 'true' && (
					<TaxonomiesChecklist
						value={searchTaxonomies}
						onChange={(value) =>
							setAttributes({ searchTaxonomies: value })
						}
					/>
				)}
				{includeTaxonomies === 'true' && (
					<SelectControl
						label={__(
							'Show post type in taxonomy headings',
							'codeweber-gutenberg-blocks'
						)}
						value={showTaxonomyPostType || 'false'}
						options={[
							{ value: 'false', label: __('No', 'codeweber-gutenberg-blocks') },
							{ value: 'true', label: __('Yes', 'codeweber-gutenberg-blocks') },
						]}
						onChange={(value) =>
							setAttributes({ showTaxonomyPostType: value })
						}
					/>
				)}
				<TextControl
					label={__('Form ID', 'codeweber-gutenberg-blocks')}
					value={formId || ''}
					help={__('Leave empty for auto', 'codeweber-gutenberg-blocks')}
					onChange={(value) => setAttributes({ formId: value })}
				/>
				<TextControl
					label={__('Form wrapper class', 'codeweber-gutenberg-blocks')}
					value={formClass || ''}
					onChange={(value) => setAttributes({ formClass: value })}
				/>
			</PanelBody>
		</>
	);
};
