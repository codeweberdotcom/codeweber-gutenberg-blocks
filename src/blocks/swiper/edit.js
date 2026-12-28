/**
 * Swiper Block - Edit Component
 *
 * @package CodeWeber Gutenberg Blocks
 */

import {
	useBlockProps,
	useInnerBlocksProps,
	InnerBlocks,
	InspectorControls,
} from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import { useEffect } from '@wordpress/element';
import {
	PanelBody,
	ToggleControl,
	TextControl,
	SelectControl,
} from '@wordpress/components';
import {
	getSwiperConfigFromAttributes,
	getSwiperContainerClasses,
	getSwiperDataAttributes,
	initSwiper,
	destroySwiper,
	SWIPER_EFFECT_OPTIONS,
} from '../../components/swiper';
import { BlockMetaFields } from '../../components/block-meta/BlockMetaFields';
import { useSelect } from '@wordpress/data';

const SwiperEdit = ({ attributes, setAttributes, clientId }) => {
	const {
		swiperMargin,
		swiperNav,
		swiperDots,
		swiperItemsXl,
		swiperItemsMd,
		swiperItemsXs,
		swiperItems,
		swiperItemsSm,
		swiperItemsLg,
		swiperItemsXxl,
		swiperItemsXxxl,
		swiperRows,
		swiperFill,
		swiperRowsXs,
		swiperRowsMd,
		swiperRowsXl,
		swiperEffect,
		swiperSpeed,
		swiperLoop,
		swiperAutoplay,
		swiperAutoplayTime,
		swiperPauseOnHover,
		swiperContainerType,
		swiperItemsAuto,
		swiperAutoHeight,
		swiperCentered,
		swiperDrag,
		swiperWatchOverflow,
		swiperUpdateResize,
		swiperReverse,
		swiperNavStyle,
		swiperNavPosition,
		swiperDotsStyle,
		swiperClass,
		swiperId,
		swiperData,
	} = attributes;

	// Get Swiper configuration from attributes
	const swiperConfig = getSwiperConfigFromAttributes(attributes);

	// Get inner blocks count for re-initialization
	const innerBlocks = useSelect(
		(select) => select('core/block-editor').getBlocks(clientId) || [],
		[clientId]
	);

	// Initialize Swiper in editor
	useEffect(() => {
		if (typeof window === 'undefined') return;

		destroySwiper(`.swiper-block-${clientId} .swiper`);

		const timer = setTimeout(() => {
			// Wrap each inner block (direct child of .swiper-wrapper) as a slide,
			// so the real Swiper init gets the structure it expects in the editor.
			const wrapper = document.querySelector(
				`.swiper-block-${clientId} .swiper .swiper-wrapper`
			);
			if (wrapper) {
				Array.from(wrapper.children).forEach((child) => {
					child.classList.add('swiper-slide');
				});
			}
			initSwiper(`.swiper-block-${clientId} .swiper`);
		}, 300);

		return () => {
			clearTimeout(timer);
			destroySwiper(`.swiper-block-${clientId} .swiper`);
		};
	}, [
		clientId,
		swiperEffect,
		swiperSpeed,
		swiperItems,
		swiperItemsXs,
		swiperItemsMd,
		swiperItemsXl,
		swiperRows,
		swiperFill,
		swiperRowsXs,
		swiperRowsMd,
		swiperRowsXl,
		swiperMargin,
		swiperNav,
		swiperDots,
		swiperLoop,
		swiperAutoplay,
		swiperContainerType,
		swiperItemsAuto,
		swiperAutoHeight,
		swiperCentered,
		swiperDrag,
		swiperWatchOverflow,
		swiperUpdateResize,
		swiperReverse,
		innerBlocks.length,
	]);

	const blockProps = useBlockProps({
		className:
			`swiper-block swiper-block-${clientId} ${swiperClass || ''}`.trim(),
		id: swiperId || undefined,
		...(swiperData ? { 'data-codeweber': swiperData } : {}),
	});

	// The InnerBlocks layout element itself becomes `.swiper-wrapper`, so its
	// direct children are the slide nodes the post-processing tags as swiper-slide.
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'swiper-wrapper' },
		{
			templateLock: false,
			orientation: 'horizontal',
			renderAppender: InnerBlocks.ButtonBlockAppender,
		}
	);

	const containerClasses =
		`${getSwiperContainerClasses(swiperConfig)} mb-10`.trim();
	const dataAttrs = getSwiperDataAttributes(swiperConfig);

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={__('Swiper Settings', 'codeweber-gutenberg-blocks')}
					initialOpen={true}
				>
					<SelectControl
						label={__(
							'Container Type',
							'codeweber-gutenberg-blocks'
						)}
						value={swiperContainerType}
						options={[
							{
								label: __(
									'Default',
									'codeweber-gutenberg-blocks'
								),
								value: '',
							},
							{
								label: __(
									'Hero Slider',
									'codeweber-gutenberg-blocks'
								),
								value: 'swiper-hero',
							},
							{
								label: __(
									'Fullscreen Slider',
									'codeweber-gutenberg-blocks'
								),
								value: 'swiper-fullscreen',
							},
						]}
						onChange={(value) =>
							setAttributes({ swiperContainerType: value })
						}
						help={__(
							'Special slider types for hero sections or fullscreen layouts',
							'codeweber-gutenberg-blocks'
						)}
					/>

					<TextControl
						label={__('Margin (px)', 'codeweber-gutenberg-blocks')}
						value={swiperMargin}
						onChange={(value) =>
							setAttributes({ swiperMargin: value })
						}
					/>

					<ToggleControl
						label={__('Auto Width', 'codeweber-gutenberg-blocks')}
						help={__(
							'Slides take width from their content. Overrides items per view.',
							'codeweber-gutenberg-blocks'
						)}
						checked={swiperItemsAuto}
						onChange={(value) =>
							setAttributes({ swiperItemsAuto: value })
						}
					/>

					<ToggleControl
						label={__('Auto Height', 'codeweber-gutenberg-blocks')}
						help={__(
							'Wrapper adapts its height to the active slide.',
							'codeweber-gutenberg-blocks'
						)}
						checked={swiperAutoHeight}
						onChange={(value) =>
							setAttributes({ swiperAutoHeight: value })
						}
					/>

					<ToggleControl
						label={__(
							'Centered Slides',
							'codeweber-gutenberg-blocks'
						)}
						help={__(
							'Active slide is centered instead of left-aligned.',
							'codeweber-gutenberg-blocks'
						)}
						checked={swiperCentered}
						onChange={(value) =>
							setAttributes({ swiperCentered: value })
						}
					/>

					<ToggleControl
						label={__('Touch Drag', 'codeweber-gutenberg-blocks')}
						help={__(
							'Allow changing slides by dragging with mouse/touch.',
							'codeweber-gutenberg-blocks'
						)}
						checked={swiperDrag}
						onChange={(value) =>
							setAttributes({ swiperDrag: value })
						}
					/>

					<ToggleControl
						label={__(
							'Watch Overflow',
							'codeweber-gutenberg-blocks'
						)}
						help={__(
							'Disable slider and hide controls when there are not enough slides.',
							'codeweber-gutenberg-blocks'
						)}
						checked={swiperWatchOverflow}
						onChange={(value) =>
							setAttributes({ swiperWatchOverflow: value })
						}
					/>

					<ToggleControl
						label={__(
							'Update on Resize',
							'codeweber-gutenberg-blocks'
						)}
						help={__(
							'Recalculate slide positions on window resize.',
							'codeweber-gutenberg-blocks'
						)}
						checked={swiperUpdateResize}
						onChange={(value) =>
							setAttributes({ swiperUpdateResize: value })
						}
					/>

					<ToggleControl
						label={__(
							'Show Navigation',
							'codeweber-gutenberg-blocks'
						)}
						checked={swiperNav}
						onChange={(value) =>
							setAttributes({ swiperNav: value })
						}
					/>

					<ToggleControl
						label={__('Show Dots', 'codeweber-gutenberg-blocks')}
						checked={swiperDots}
						onChange={(value) =>
							setAttributes({ swiperDots: value })
						}
					/>

					<TextControl
						label={__(
							'Items XL (≥1200px)',
							'codeweber-gutenberg-blocks'
						)}
						value={swiperItemsXl}
						onChange={(value) =>
							setAttributes({ swiperItemsXl: value })
						}
					/>

					<TextControl
						label={__(
							'Items MD (≥768px)',
							'codeweber-gutenberg-blocks'
						)}
						value={swiperItemsMd}
						onChange={(value) =>
							setAttributes({ swiperItemsMd: value })
						}
					/>

					<TextControl
						label={__(
							'Items XS (<576px)',
							'codeweber-gutenberg-blocks'
						)}
						value={swiperItemsXs}
						onChange={(value) =>
							setAttributes({ swiperItemsXs: value })
						}
					/>

					<TextControl
						label={__(
							'Items (default)',
							'codeweber-gutenberg-blocks'
						)}
						value={swiperItems}
						onChange={(value) =>
							setAttributes({ swiperItems: value })
						}
					/>

					<TextControl
						label={__(
							'Rows (default)',
							'codeweber-gutenberg-blocks'
						)}
						type="number"
						value={swiperRows}
						onChange={(value) =>
							setAttributes({ swiperRows: value })
						}
						help={__(
							'Number of rows (Swiper Grid). > 1 enables multi-row layout. Incompatible with Loop and Auto Width.',
							'codeweber-gutenberg-blocks'
						)}
					/>

					{Number(swiperRows) > 1 && (
						<>
							<SelectControl
								label={__(
									'Fill',
									'codeweber-gutenberg-blocks'
								)}
								value={swiperFill}
								options={[
									{
										label: __(
											'Row',
											'codeweber-gutenberg-blocks'
										),
										value: 'row',
									},
									{
										label: __(
											'Column',
											'codeweber-gutenberg-blocks'
										),
										value: 'column',
									},
								]}
								onChange={(value) =>
									setAttributes({ swiperFill: value })
								}
								help={__(
									'Slide fill order across the grid.',
									'codeweber-gutenberg-blocks'
								)}
							/>

							<TextControl
								label={__(
									'Rows XL (≥1200px)',
									'codeweber-gutenberg-blocks'
								)}
								type="number"
								value={swiperRowsXl}
								onChange={(value) =>
									setAttributes({ swiperRowsXl: value })
								}
							/>

							<TextControl
								label={__(
									'Rows MD (≥768px)',
									'codeweber-gutenberg-blocks'
								)}
								type="number"
								value={swiperRowsMd}
								onChange={(value) =>
									setAttributes({ swiperRowsMd: value })
								}
							/>

							<TextControl
								label={__(
									'Rows XS (<576px)',
									'codeweber-gutenberg-blocks'
								)}
								type="number"
								value={swiperRowsXs}
								onChange={(value) =>
									setAttributes({ swiperRowsXs: value })
								}
							/>
						</>
					)}

					<SelectControl
						label={__('Effect', 'codeweber-gutenberg-blocks')}
						value={swiperEffect}
						options={SWIPER_EFFECT_OPTIONS}
						onChange={(value) =>
							setAttributes({ swiperEffect: value })
						}
					/>

					<TextControl
						label={__('Speed (ms)', 'codeweber-gutenberg-blocks')}
						type="number"
						value={swiperSpeed}
						onChange={(value) =>
							setAttributes({
								swiperSpeed: parseInt(value) || 500,
							})
						}
					/>

					<ToggleControl
						label={__('Loop', 'codeweber-gutenberg-blocks')}
						checked={swiperLoop}
						onChange={(value) =>
							setAttributes({ swiperLoop: value })
						}
					/>

					<ToggleControl
						label={__('Autoplay', 'codeweber-gutenberg-blocks')}
						checked={swiperAutoplay}
						onChange={(value) =>
							setAttributes({ swiperAutoplay: value })
						}
					/>

					{swiperAutoplay && (
						<>
							<TextControl
								label={__(
									'Autoplay Time (ms)',
									'codeweber-gutenberg-blocks'
								)}
								type="number"
								value={swiperAutoplayTime}
								onChange={(value) =>
									setAttributes({
										swiperAutoplayTime:
											parseInt(value) || 5000,
									})
								}
							/>

							<ToggleControl
								label={__(
									'Reverse Direction',
									'codeweber-gutenberg-blocks'
								)}
								checked={swiperReverse}
								onChange={(value) =>
									setAttributes({ swiperReverse: value })
								}
							/>

							<ToggleControl
								label={__(
									'Pause on hover',
									'codeweber-gutenberg-blocks'
								)}
								help={__(
									'Autoplay stops while the pointer is over the slider.',
									'codeweber-gutenberg-blocks'
								)}
								checked={swiperPauseOnHover}
								onChange={(value) =>
									setAttributes({ swiperPauseOnHover: value })
								}
							/>
						</>
					)}

					<SelectControl
						label={__('Nav Style', 'codeweber-gutenberg-blocks')}
						value={swiperNavStyle}
						options={[
							{
								label: __('Dark', 'codeweber-gutenberg-blocks'),
								value: 'nav-dark',
							},
							{
								label: __(
									'Light',
									'codeweber-gutenberg-blocks'
								),
								value: 'nav-light',
							},
						]}
						onChange={(value) =>
							setAttributes({ swiperNavStyle: value })
						}
					/>

					<SelectControl
						label={__('Dots Style', 'codeweber-gutenberg-blocks')}
						value={swiperDotsStyle}
						options={[
							{
								label: __('Over', 'codeweber-gutenberg-blocks'),
								value: 'dots-over',
							},
							{
								label: __(
									'Light',
									'codeweber-gutenberg-blocks'
								),
								value: 'dots-light',
							},
							{
								label: __('Dark', 'codeweber-gutenberg-blocks'),
								value: 'dots-dark',
							},
						]}
						onChange={(value) =>
							setAttributes({ swiperDotsStyle: value })
						}
					/>
				</PanelBody>

				<PanelBody
					title={__('Advanced', 'codeweber-gutenberg-blocks')}
					initialOpen={false}
				>
					<BlockMetaFields
						attributes={attributes}
						setAttributes={setAttributes}
						fieldKeys={{
							classKey: 'swiperClass',
							dataKey: 'swiperData',
							idKey: 'swiperId',
						}}
						labels={{
							classLabel: __(
								'Swiper Class',
								'codeweber-gutenberg-blocks'
							),
							dataLabel: __(
								'Swiper Data',
								'codeweber-gutenberg-blocks'
							),
							idLabel: __(
								'Swiper ID',
								'codeweber-gutenberg-blocks'
							),
						}}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<div className={containerClasses} {...dataAttrs}>
					<div className="swiper">
						<div {...innerBlocksProps} />
					</div>
				</div>
			</div>
		</>
	);
};

export default SwiperEdit;
