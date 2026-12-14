/**
 * Theme color for icons. Empty value keeps the theme's own link color.
 */

import { __ } from '@wordpress/i18n';
import { SelectControl } from '@wordpress/components';
import { colors } from '../../utilities/colors';

export const IconColorControl = ({ value, onChange }) => (
	<SelectControl
		label={__('Icon color', 'codeweber-gutenberg-blocks')}
		value={value || ''}
		options={[
			{ label: __('Default', 'codeweber-gutenberg-blocks'), value: '' },
			...colors.filter((color) => color.value !== 'transparent'),
		]}
		onChange={onChange}
	/>
);
