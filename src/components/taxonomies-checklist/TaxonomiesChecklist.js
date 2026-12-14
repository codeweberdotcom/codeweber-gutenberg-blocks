/**
 * Taxonomies checklist. Stores the selection as a comma-separated string
 * ("category,product_cat"); an empty value means all taxonomies.
 */

import { __ } from '@wordpress/i18n';
import { BaseControl, CheckboxControl } from '@wordpress/components';

export const TaxonomiesChecklist = ({ value, onChange }) => {
	// Passed from PHP, already sorted by post type.
	const options = window.cwgbSearchTaxonomies || [];

	if (!options.length) {
		return null;
	}

	const all = options.map((option) => option.value);
	const stored = String(value || '')
		.split(',')
		.map((item) => item.trim())
		.filter((item) => all.includes(item));
	const selected = stored.length ? stored : all;

	const toggle = (taxonomy, checked) => {
		const next = all.filter((item) =>
			item === taxonomy ? checked : selected.includes(item)
		);
		// At least one stays selected. Empty means "all", so new ones are included.
		if (next.length) {
			onChange(next.length === all.length ? '' : next.join(','));
		}
	};

	return (
		<BaseControl
			id="cwgb-search-taxonomies"
			label={__('Taxonomies to search', 'codeweber-gutenberg-blocks')}
			help={__(
				'Term names are searched in these taxonomies. At least one is required.',
				'codeweber-gutenberg-blocks'
			)}
			__nextHasNoMarginBottom
		>
			{options.map((option) => (
				<CheckboxControl
					key={option.value}
					label={`${option.label} (${option.postTypes.join(', ')})`}
					checked={selected.includes(option.value)}
					disabled={
						selected.length === 1 && selected[0] === option.value
					}
					onChange={(checked) => toggle(option.value, checked)}
				/>
			))}
		</BaseControl>
	);
};
