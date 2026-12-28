import {
	useBlockProps,
	InspectorControls,
	InnerBlocks,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	TextareaControl,
	ToggleControl,
	SelectControl,
	ComboboxControl,
	TabPanel,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import {
	Icon,
	cog,
	inbox,
	comment,
	shield,
	justifySpaceBetween,
	positionCenter,
} from '@wordpress/icons';
import { TagControl } from '../../components/tag/TagControl';
import { BlockMetaFields } from '../../components/block-meta/BlockMetaFields';
import { GridControl, getGapClasses } from '../../components/grid-control';
import { PositioningControl } from '../../components/layout/PositioningControl';
import { ColorTypeControl } from '../../components/colors/ColorTypeControl';
import { colors } from '../../utilities/colors';

// Tab icon with native title tooltip
const TabIcon = ({ icon, label }) => (
	<span
		title={label}
		style={{
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
		}}
	>
		<Icon icon={icon} size={20} />
	</span>
);

const FormEdit = ({ attributes, setAttributes, clientId }) => {
	const {
		formId,
		formType,
		recipientEmail,
		senderEmail,
		senderName,
		subject,
		successMessage,
		errorMessage,
		enableCaptcha,
		captchaType,
		enableRateLimit,
		rateLimitCount,
		rateLimitPeriod,
blockClass,
		blockData,
		blockId,
		formGapType,
		formGap,
		formGapXs,
		formGapSm,
		formGapMd,
		formGapLg,
		formGapXl,
		formGapXxl,
		formGapXxxl,
		formAlignItems,
		formJustifyContent,
		formTextAlign,
		formPosition,
		formTitle,
		formSubtitle,
		formTitleTag,
		formSubtitleTag,
		formTitleClass,
		formSubtitleClass,
		sidebarStepNav,
		sidebarStepNavMode,
		sidebarTheme,
		sidebarAccentColor,
		sidebarAccentColorType,
	} = attributes;

	// Получаем информацию о текущем посте (для синхронизации ID формы с CPT "Форма")
	const { postId, postType } = useSelect((select) => {
		const editor = select('core/editor');
		return {
			postId: editor?.getCurrentPostId ? editor.getCurrentPostId() : null,
			postType: editor?.getCurrentPostType
				? editor.getCurrentPostType()
				: null,
		};
	}, []);

	// Если мы внутри CPT codeweber_form — автоматически проставляем formId = ID записи CPT
	useEffect(() => {
		if (postType === 'codeweber_form' && postId) {
			const postIdStr = String(postId);
			if (formId !== postIdStr) {
				setAttributes({ formId: postIdStr });
			}
		}
	}, [postId, postType, formId, setAttributes]);

	// Sidebar step nav в режиме shortcode требует Block ID (это и есть id
	// шорткода [codeweber_form_steps]) — проставляем его автоматически,
	// чтобы шорткод был готов к копированию сразу, без ручной настройки.
	useEffect(() => {
		if (
			sidebarStepNav &&
			sidebarStepNavMode === 'shortcode' &&
			!blockId
		) {
			const generatedId = formId
				? `form-${formId}`
				: `cwgb-form-${clientId.slice(0, 8)}`;
			setAttributes({ blockId: generatedId });
		}
	}, [
		sidebarStepNav,
		sidebarStepNavMode,
		blockId,
		formId,
		clientId,
		setAttributes,
	]);

	// Инициализируем дефолтные значения для сообщений, если они пустые
	useEffect(() => {
		const defaultSuccessMessage = __(
			'Thank you! Your message has been sent.',
			'codeweber-gutenberg-blocks'
		);
		const defaultErrorMessage = __(
			'An error occurred. Please try again.',
			'codeweber-gutenberg-blocks'
		);

		const updates = {};
		if (!successMessage || successMessage.trim() === '') {
			updates.successMessage = defaultSuccessMessage;
		}
		if (!errorMessage || errorMessage.trim() === '') {
			updates.errorMessage = defaultErrorMessage;
		}

		if (Object.keys(updates).length > 0) {
			setAttributes(updates);
		}
	}, []); // Выполняется только при монтировании компонента

	const isSavingPost = useSelect(
		(select) => select('core/editor')?.isSavingPost?.() || false,
		[]
	);

	useEffect(() => {
		if (!isSavingPost) return;
		const storeBlocks =
			window.wp?.data?.select('core/block-editor')?.getBlocks(clientId);
		// eslint-disable-next-line no-console
		console.log(
			'[FormDebug] SAVING clientId=' +
				clientId +
				' innerBlocks.length=' +
				(storeBlocks?.length ?? 'N/A')
		);
		// eslint-disable-next-line no-console
		console.log(
			'[FormDebug] Blocks:',
			JSON.stringify(storeBlocks?.map((b) => b.name))
		);
	}, [isSavingPost, clientId]);

	// Переменные для темы письма: общие + имена полей этой формы ({phone}, {city}...)
	const formInnerBlocks = useSelect(
		(select) => select('core/block-editor').getBlocks(clientId),
		[clientId]
	);
	const subjectVariables = useMemo(() => {
		const names = [];
		const walk = (blocks) => {
			(blocks || []).forEach((block) => {
				const { fieldName, fieldType } = block.attributes || {};
				if (
					block.name === 'codeweber-blocks/form-field' &&
					fieldName &&
					fieldType !== 'consents_block' &&
					!names.includes(fieldName)
				) {
					names.push(fieldName);
				}
				if (block.innerBlocks?.length) {
					walk(block.innerBlocks);
				}
			});
		};
		walk(formInnerBlocks);
		return ['form_name', 'page_title', 'page_url', 'date', 'time', 'site_name', ...names]
			.map((name) => `{${name}}`)
			.join(', ');
	}, [formInnerBlocks]);

	// Функция для получения шаблона блоков
	const getTemplateBlocks = () => {
		// Базовый блок Title для всех форм
		const titleBlock = [
			'codeweber-gutenberg-blocks/heading-subtitle',
			{
				enableTitle: true,
				enableSubtitle: false,
				enableText: true,
				title: __('Feedback form', 'codeweber-gutenberg-blocks'),
				subtitle: '',
				text: __(
					"Write to us — we'll be happy to answer your questions.",
					'codeweber-gutenberg-blocks'
				),
				titleTag: 'h2',
				textTag: 'p',
			},
		];

		if (formType === 'testimonial') {
			return [
				titleBlock,
				[
					'codeweber-blocks/form-field',
					{
						fieldType: 'textarea',
						fieldName: 'testimonial_text',
						fieldLabel: __(
							'Your Review',
							'codeweber-gutenberg-blocks'
						),
						isRequired: true,
					},
				],
				[
					'codeweber-blocks/form-field',
					{
						fieldType: 'rating',
						fieldName: 'rating',
						fieldLabel: __('Rating', 'codeweber-gutenberg-blocks'),
						isRequired: true,
					},
				],
				[
					'codeweber-blocks/form-field',
					{
						fieldType: 'text',
						fieldName: 'name',
						fieldLabel: __(
							'Your Name',
							'codeweber-gutenberg-blocks'
						),
						isRequired: true,
						showForGuestsOnly: true,
					},
				],
				[
					'codeweber-blocks/form-field',
					{
						fieldType: 'email',
						fieldName: 'author_email',
						fieldLabel: __(
							'Your Email',
							'codeweber-gutenberg-blocks'
						),
						isRequired: true,
						showForGuestsOnly: true,
					},
				],
				[
					'codeweber-blocks/form-field',
					{
						fieldType: 'author_role',
						fieldName: 'role',
						fieldLabel: __(
							'Your Position',
							'codeweber-gutenberg-blocks'
						),
					},
				],
				[
					'codeweber-blocks/form-field',
					{
						fieldType: 'text',
						fieldName: 'company',
						fieldLabel: __('Company', 'codeweber-gutenberg-blocks'),
					},
				],
				[
					'codeweber-blocks/form-field',
					{
						fieldType: 'consents_block',
						width: 'col-12',
					},
				],
				[
					'codeweber-blocks/submit-button',
					{
						buttonText: __(
							'Submit Review',
							'codeweber-gutenberg-blocks'
						),
						buttonClass: 'btn btn-primary',
					},
				],
			];
		}

		// Дефолтный шаблон для обычных форм
		return [
			titleBlock,
			[
				'codeweber-blocks/form-field',
				{
					fieldType: 'text',
					fieldName: 'name',
					fieldLabel: __('Name', 'codeweber-gutenberg-blocks'),
					isRequired: true,
				},
			],
			[
				'codeweber-blocks/form-field',
				{
					fieldType: 'email',
					fieldName: 'email',
					fieldLabel: __('Email', 'codeweber-gutenberg-blocks'),
					isRequired: true,
				},
			],
			[
				'codeweber-blocks/form-field',
				{
					fieldType: 'textarea',
					fieldName: 'message',
					fieldLabel: __('Message', 'codeweber-gutenberg-blocks'),
					isRequired: true,
				},
			],
			[
				'codeweber-blocks/form-field',
				{
					fieldType: 'consents_block',
					width: 'col-12',
				},
			],
			[
				'codeweber-blocks/submit-button',
				{
					buttonText: __(
						'Send Message',
						'codeweber-gutenberg-blocks'
					),
					buttonClass: 'btn btn-primary',
				},
			],
		];
	};

	// eslint-disable-next-line react-hooks/exhaustive-deps
	const templateBlocks = useMemo(() => getTemplateBlocks(), [formType]);

	const blockProps = useBlockProps({
		className: 'codeweber-form-block',
	});

	const tabs = [
		{
			name: 'form',
			title: (
				<TabIcon
					icon={cog}
					label={__('Form', 'codeweber-gutenberg-blocks')}
				/>
			),
		},
		{
			name: 'email',
			title: (
				<TabIcon
					icon={inbox}
					label={__('Email', 'codeweber-gutenberg-blocks')}
				/>
			),
		},
		{
			name: 'messages',
			title: (
				<TabIcon
					icon={comment}
					label={__('Messages', 'codeweber-gutenberg-blocks')}
				/>
			),
		},
		{
			name: 'security',
			title: (
				<TabIcon
					icon={shield}
					label={__('Security', 'codeweber-gutenberg-blocks')}
				/>
			),
		},
		{
			name: 'align',
			title: (
				<TabIcon
					icon={positionCenter}
					label={__('Position', 'codeweber-gutenberg-blocks')}
				/>
			),
		},
		{
			name: 'gap',
			title: (
				<TabIcon
					icon={justifySpaceBetween}
					label={__('Gap', 'codeweber-gutenberg-blocks')}
				/>
			),
		},
		{
			name: 'settings',
			title: (
				<TabIcon
					icon={cog}
					label={__('Settings', 'codeweber-gutenberg-blocks')}
				/>
			),
		},
	];

	return (
		<>
			<InspectorControls>
				<TabPanel tabs={tabs}>
					{(tab) => (
						<>
							{/* FORM TAB */}
							{tab.name === 'form' && (
								<PanelBody
									title={__(
										'Form Settings',
										'codeweber-gutenberg-blocks'
									)}
									initialOpen={true}
								>
									<SelectControl
										label={__(
											'Form Type',
											'codeweber-gutenberg-blocks'
										)}
										value={formType || 'form'}
										options={[
											{
												label: __(
													'Regular Form',
													'codeweber-gutenberg-blocks'
												),
												value: 'form',
											},
											{
												label: __(
													'Newsletter Subscription',
													'codeweber-gutenberg-blocks'
												),
												value: 'newsletter',
											},
											{
												label: __(
													'Testimonial Form',
													'codeweber-gutenberg-blocks'
												),
												value: 'testimonial',
											},
											{
												label: __(
													'Resume Form',
													'codeweber-gutenberg-blocks'
												),
												value: 'resume',
											},
											{
												label: __(
													'Callback Request',
													'codeweber-gutenberg-blocks'
												),
												value: 'callback',
											},
											{
												label: __(
													'FAQ Question',
													'codeweber-gutenberg-blocks'
												),
												value: 'faq',
											},
											{
												label: __(
													'Event Registration',
													'codeweber-gutenberg-blocks'
												),
												value: 'event-registration',
											},
											{
												label: __(
													'Questionnaire',
													'codeweber-gutenberg-blocks'
												),
												value: 'questionnaire',
											},
											{
												label: __(
													'Brief',
													'codeweber-gutenberg-blocks'
												),
												value: 'brief',
											},
										]}
										onChange={(value) =>
											setAttributes({ formType: value })
										}
										help={__(
											'Select the type of form. This determines how the form is processed.',
											'codeweber-gutenberg-blocks'
										)}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<TextControl
										label={__(
											'Form ID',
											'codeweber-gutenberg-blocks'
										)}
										value={
											formId ||
											(postId ? String(postId) : '')
										}
										disabled={true}
										help={__(
											'Form ID is assigned automatically from the CPT Form ID and cannot be changed here.',
											'codeweber-gutenberg-blocks'
										)}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<ToggleControl
										label={__(
											'Sidebar Step Navigation',
											'codeweber-gutenberg-blocks'
										)}
										checked={!!sidebarStepNav}
										onChange={(value) =>
											setAttributes({
												sidebarStepNav: value,
											})
										}
										help={__(
											'Show step list in a left sidebar instead of the progress bar. Only applies to multi-page forms (2+ Form Page blocks).',
											'codeweber-gutenberg-blocks'
										)}
										__nextHasNoMarginBottom
									/>
									{sidebarStepNav && (
										<>
											<SelectControl
												label={__(
													'Sidebar Placement',
													'codeweber-gutenberg-blocks'
												)}
												value={
													sidebarStepNavMode ||
													'inline'
												}
												options={[
													{
														label: __(
															'Inline (next to the form)',
															'codeweber-gutenberg-blocks'
														),
														value: 'inline',
													},
													{
														label: __(
															'Shortcode (place manually)',
															'codeweber-gutenberg-blocks'
														),
														value: 'shortcode',
													},
												]}
												onChange={(value) =>
													setAttributes({
														sidebarStepNavMode:
															value,
													})
												}
												__nextHasNoMarginBottom
												__next40pxDefaultSize
											/>
											{sidebarStepNavMode ===
												'shortcode' && (
												<TextControl
													label={__(
														'Shortcode',
														'codeweber-gutenberg-blocks'
													)}
													value={
														blockId
															? `[codeweber_form_steps id="${blockId}"]`
															: ''
													}
													readOnly
													onChange={() => {}}
													help={__(
														'Copy this shortcode into any other block on the page to place the step list there.',
														'codeweber-gutenberg-blocks'
													)}
													__nextHasNoMarginBottom
													__next40pxDefaultSize
												/>
											)}
											<SelectControl
												label={__(
													'Sidebar Theme',
													'codeweber-gutenberg-blocks'
												)}
												value={sidebarTheme || 'light'}
												options={[
													{
														label: __(
															'Light',
															'codeweber-gutenberg-blocks'
														),
														value: 'light',
													},
													{
														label: __(
															'Dark',
															'codeweber-gutenberg-blocks'
														),
														value: 'dark',
													},
												]}
												onChange={(value) =>
													setAttributes({
														sidebarTheme: value,
													})
												}
												__nextHasNoMarginBottom
												__next40pxDefaultSize
											/>
											<ColorTypeControl
												label={__(
													'Accent Color Type',
													'codeweber-gutenberg-blocks'
												)}
												value={
													sidebarAccentColorType ||
													'solid'
												}
												options={[
													{
														value: 'solid',
														label: __(
															'Solid',
															'codeweber-gutenberg-blocks'
														),
													},
													{
														value: 'soft',
														label: __(
															'Soft',
															'codeweber-gutenberg-blocks'
														),
													},
													{
														value: 'pale',
														label: __(
															'Pale',
															'codeweber-gutenberg-blocks'
														),
													},
												]}
												onChange={(value) =>
													setAttributes({
														sidebarAccentColorType:
															value,
													})
												}
											/>
											<ComboboxControl
												label={__(
													'Accent Color',
													'codeweber-gutenberg-blocks'
												)}
												value={
													sidebarAccentColor ||
													'primary'
												}
												options={colors}
												onChange={(value) =>
													setAttributes({
														sidebarAccentColor:
															value,
													})
												}
											/>
										</>
									)}
								</PanelBody>
							)}

							{/* EMAIL TAB */}
							{tab.name === 'email' && (
								<PanelBody
									title={__(
										'Email Settings',
										'codeweber-gutenberg-blocks'
									)}
									initialOpen={true}
								>
									<TextControl
										label={__(
											'Recipient Email',
											'codeweber-gutenberg-blocks'
										)}
										value={recipientEmail}
										onChange={(value) =>
											setAttributes({
												recipientEmail: value,
											})
										}
										help={__(
											'One or more email addresses, separated by commas',
											'codeweber-gutenberg-blocks'
										)}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<TextControl
										label={__(
											'Sender Email',
											'codeweber-gutenberg-blocks'
										)}
										type="email"
										value={senderEmail}
										onChange={(value) =>
											setAttributes({
												senderEmail: value,
											})
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<TextControl
										label={__(
											'Sender Name',
											'codeweber-gutenberg-blocks'
										)}
										value={senderName}
										onChange={(value) =>
											setAttributes({ senderName: value })
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<TextControl
										label={__(
											'Email Subject',
											'codeweber-gutenberg-blocks'
										)}
										value={subject}
										onChange={(value) =>
											setAttributes({ subject: value })
										}
										help={`${__(
											'Available variables:',
											'codeweber-gutenberg-blocks'
										)} ${subjectVariables}`}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
								</PanelBody>
							)}

							{/* MESSAGES TAB */}
							{tab.name === 'messages' && (
								<PanelBody
									title={__(
										'Messages',
										'codeweber-gutenberg-blocks'
									)}
									initialOpen={true}
								>
									<TextareaControl
										label={__(
											'Success Message',
											'codeweber-gutenberg-blocks'
										)}
										value={
											successMessage ||
											__(
												'Thank you! Your message has been sent.',
												'codeweber-gutenberg-blocks'
											)
										}
										onChange={(value) =>
											setAttributes({
												successMessage: value,
											})
										}
										help={__(
											'Message shown after successful form submission',
											'codeweber-gutenberg-blocks'
										)}
									/>
									<TextareaControl
										label={__(
											'Error Message',
											'codeweber-gutenberg-blocks'
										)}
										value={
											errorMessage ||
											__(
												'An error occurred. Please try again.',
												'codeweber-gutenberg-blocks'
											)
										}
										onChange={(value) =>
											setAttributes({
												errorMessage: value,
											})
										}
										help={__(
											'Message shown when form submission fails',
											'codeweber-gutenberg-blocks'
										)}
									/>
								</PanelBody>
							)}

							{/* SECURITY TAB */}
							{tab.name === 'security' && (
								<PanelBody
									title={__(
										'Security',
										'codeweber-gutenberg-blocks'
									)}
									initialOpen={true}
								>
									<ToggleControl
										label={__(
											'Enable Captcha',
											'codeweber-gutenberg-blocks'
										)}
										checked={enableCaptcha}
										onChange={(value) =>
											setAttributes({
												enableCaptcha: value,
											})
										}
										__nextHasNoMarginBottom
									/>
									{enableCaptcha && (
										<SelectControl
											label={__(
												'Captcha Type',
												'codeweber-gutenberg-blocks'
											)}
											value={captchaType}
											options={[
												{
													label: __(
														'Honeypot',
														'codeweber-gutenberg-blocks'
													),
													value: 'honeypot',
												},
											]}
											onChange={(value) =>
												setAttributes({
													captchaType: value,
												})
											}
											__nextHasNoMarginBottom
											__next40pxDefaultSize
										/>
									)}
									<ToggleControl
										label={__(
											'Enable Rate Limiting',
											'codeweber-gutenberg-blocks'
										)}
										checked={enableRateLimit}
										onChange={(value) =>
											setAttributes({
												enableRateLimit: value,
											})
										}
										__nextHasNoMarginBottom
									/>
									{enableRateLimit && (
										<>
											<TextControl
												label={__(
													'Max Submissions',
													'codeweber-gutenberg-blocks'
												)}
												type="number"
												value={rateLimitCount}
												onChange={(value) =>
													setAttributes({
														rateLimitCount:
															parseInt(value) ||
															5,
													})
												}
											/>
											<TextControl
												label={__(
													'Time Period (seconds)',
													'codeweber-gutenberg-blocks'
												)}
												type="number"
												value={rateLimitPeriod}
												onChange={(value) =>
													setAttributes({
														rateLimitPeriod:
															parseInt(value) ||
															60,
													})
												}
											/>
										</>
									)}
								</PanelBody>
							)}

							{/* ALIGN TAB */}
							{tab.name === 'align' && (
								<div style={{ padding: '16px' }}>
									<PositioningControl
										title={__(
											'Form Align',
											'codeweber-gutenberg-blocks'
										)}
										alignItems={formAlignItems}
										onAlignItemsChange={(value) =>
											setAttributes({
												formAlignItems: value,
											})
										}
										justifyContent={formJustifyContent}
										onJustifyContentChange={(value) =>
											setAttributes({
												formJustifyContent: value,
											})
										}
										textAlign={formTextAlign}
										onTextAlignChange={(value) =>
											setAttributes({
												formTextAlign: value,
											})
										}
										position={formPosition}
										onPositionChange={(value) =>
											setAttributes({
												formPosition: value,
											})
										}
										noPanel={true}
									/>
								</div>
							)}

							{/* GAP TAB */}
							{tab.name === 'gap' && (
								<div style={{ padding: '16px' }}>
									<GridControl
										attributes={attributes}
										setAttributes={setAttributes}
										attributePrefix="form"
										showRowCols={false}
										showGap={true}
										showSpacing={false}
									/>
								</div>
							)}

							{/* SETTINGS TAB */}
							{tab.name === 'settings' && (
								<PanelBody
									title={__(
										'Advanced',
										'codeweber-gutenberg-blocks'
									)}
									initialOpen={true}
								>
									<BlockMetaFields
										attributes={attributes}
										setAttributes={setAttributes}
										fieldKeys={{
											classKey: 'blockClass',
											dataKey: 'blockData',
											idKey: 'blockId',
										}}
										labels={{
											classLabel: __(
												'Block Class',
												'codeweber-gutenberg-blocks'
											),
											dataLabel: __(
												'Block Data',
												'codeweber-gutenberg-blocks'
											),
											idLabel: __(
												'Block ID',
												'codeweber-gutenberg-blocks'
											),
										}}
									/>
								</PanelBody>
							)}
						</>
					)}
				</TabPanel>
			</InspectorControls>

			<div {...blockProps}>
				<div className="form-preview">
					{(() => {
						const gapClasses = getGapClasses(attributes, 'form');
						const rowClasses = ['row', ...gapClasses].filter(
							Boolean
						);
						const rowClassName =
							rowClasses.length > 1
								? rowClasses.join(' ')
								: 'row g-4';

						// Добавляем классы выравнивания к элементу с row и gap (для редактора)
						const alignmentClasses = [];
						if (formAlignItems) {
							alignmentClasses.push(formAlignItems.trim());
						}
						if (formJustifyContent) {
							alignmentClasses.push(
								'd-flex',
								formJustifyContent.trim()
							);
						}
						if (formTextAlign) {
							alignmentClasses.push(formTextAlign.trim());
						}
						if (formPosition) {
							alignmentClasses.push(formPosition.trim());
						}

						const finalRowClassName = [
							rowClassName,
							...alignmentClasses,
						]
							.filter(Boolean)
							.join(' ');

						return (
							<div
								className={`form-fields-preview ${finalRowClassName}`}
							>
								<InnerBlocks
									allowedBlocks={[
										'codeweber-blocks/form-field',
										'codeweber-blocks/form-page',
										'codeweber-blocks/submit-button',
										'codeweber-gutenberg-blocks/heading-subtitle',
									]}
									template={templateBlocks}
									templateLock={false}
								/>
							</div>
						);
					})()}
				</div>
			</div>
		</>
	);
};

export default FormEdit;
