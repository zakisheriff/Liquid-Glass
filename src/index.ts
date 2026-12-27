// @zakisheriff/liquid-glass — Liquid glass UI components for React
// Built by Zaki Sheriff

import './styles/base.css';

// Components
export { GlassButton } from './components/GlassButton';
export type { GlassButtonProps } from './components/GlassButton';

export { GlassCard } from './components/GlassCard';
export type { GlassCardProps } from './components/GlassCard';

export { GlassInput } from './components/GlassInput';
export type { GlassInputProps } from './components/GlassInput';

export { GlassSheet } from './components/GlassSheet';
export type { GlassSheetProps } from './components/GlassSheet';

export { GlassAlert } from './components/GlassAlert';
export type { GlassAlertProps, GlassAlertAction } from './components/GlassAlert';

export { GlassMenu } from './components/GlassMenu';
export type { GlassMenuProps, GlassMenuItem } from './components/GlassMenu';

export { GlassToolbar } from './components/GlassToolbar';
export type { GlassToolbarProps, GlassToolbarItem } from './components/GlassToolbar';

export { GlassSelect } from './components/GlassSelect';
export type { GlassSelectProps, GlassSelectOption } from './components/GlassSelect';

export { GlassEditMenu } from './components/GlassEditMenu';
export type { GlassEditMenuProps, GlassEditMenuItem } from './components/GlassEditMenu';

export { GlassActionSheet } from './components/GlassActionSheet';
export type { GlassActionSheetProps, GlassActionSheetAction } from './components/GlassActionSheet';

export { GlassDatePicker } from './components/GlassDatePicker';
export type { GlassDatePickerProps } from './components/GlassDatePicker';

export { GlassTimePicker } from './components/GlassTimePicker';
export type { GlassTimePickerProps } from './components/GlassTimePicker';

export { GlassNav } from './components/GlassNav';
export type { GlassNavProps, GlassNavItem } from './components/GlassNav';

export { GlassAgentTabBar } from './components/GlassAgentTabBar';
export type { GlassAgentTabBarProps, GlassAgentTabBarItem } from './components/GlassAgentTabBar';

export { GlassSegmented } from './components/GlassSegmented';
export type { GlassSegmentedProps, GlassSegmentedOption } from './components/GlassSegmented';

export { GlassSlider } from './components/GlassSlider';
export type { GlassSliderProps } from './components/GlassSlider';

export { GlassSwitch } from './components/GlassSwitch';
export type { GlassSwitchProps } from './components/GlassSwitch';

export { GlassSpinner } from './components/GlassSpinner';
export type { GlassSpinnerProps } from './components/GlassSpinner';

// Filter provider (kept for compatibility; components bake their own refraction now)
/** @deprecated Unused since v0.2; removed in 0.4.0. */
export { LiquidGlassFilter } from './filters/LiquidGlassFilter';
export type { LiquidGlassFilterProps } from './filters/LiquidGlassFilter';

// Engine (for building custom glass components)
export { useRefraction, canRefractBackdrop } from './engine/refraction';
export { setGlassQuality } from './engine/quality';
export type { GlassQuality } from './engine/quality';
export type { GlassShape, GlassKind } from './engine/refraction';
export { usePress } from './engine/press';
export type { PressOptions } from './engine/press';
export { createSpring, springFrom, SPRINGS } from './engine/spring';
export type { Spring, SpringConfig } from './engine/spring';
export { haptic } from './engine/haptics';

// Legacy hooks
export { useGlassEffect } from './hooks/useGlassEffect';
export type { UseGlassEffectOptions } from './hooks/useGlassEffect';

export { useGlassAnimation } from './hooks/useGlassAnimation';
export type { GlassAnimationState } from './hooks/useGlassAnimation';
export { GlassTabDock } from './components/GlassTabDock';
export type { GlassTabDockProps } from './components/GlassTabDock';
