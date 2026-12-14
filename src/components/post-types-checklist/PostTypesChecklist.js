/**
 * Post types checklist. Stores the selection as a comma-separated string ("post,product").
 *
 */

import { __ } from '@wordpress/i18n';
import { BaseControl, CheckboxControl, Spinner } from '@wordpress/components';

export const PostTypesChecklist = ({ value, options, onChange }) => {
	const selected = String(value || 'post')
		.split(',')
		.map((item) => item.trim())
		.filter(Boolean);

	const toggle = (type, checked) => {
		const next = checked
			? [...selected, type]
			: selected.filter((item) => item !== type);
		// At least one post type stays selected.
		if (next.length) {
			onChange(next.join(','));
		}
	};

	return (
		<BaseControl
			id="cwgb-search-post-types"
			label={__('Post types', 'codeweber-gutenberg-blocks')}
			help={__(
				'Post types to search in. At least one is required.',
				'codeweber-gutenberg-blocks'
			)}
			__nextHasNoMarginBottom
		>
			{options.length ? (
				options.map((option) => (
					<CheckboxControl
						key={option.value}
						label={option.label}
						checked={selected.includes(option.value)}
						disabled={
							selected.length === 1 && selected[0] === option.value
						}
						onChange={(checked) => toggle(option.value, checked)}
					/>
				))
			) : (
				<Spinner />
			)}
		</BaseControl>
	);
};
