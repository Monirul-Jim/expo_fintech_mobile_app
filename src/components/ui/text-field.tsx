import { forwardRef, useState, type ReactNode } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/hooks/use-translation";
import { translateIfKey } from "@/i18n";

export type TextFieldProps = TextInputProps & {
  label?: string;
  error?: string;
  helperText?: string;
  leftAccessory?: ReactNode;
  rightAccessory?: ReactNode;
};

export const TextField = forwardRef<TextInput, TextFieldProps>(
  function TextField(
    {
      label,
      error,
      helperText,
      leftAccessory,
      rightAccessory,
      style,
      onFocus,
      onBlur,
      ...inputProps
    },
    ref,
  ) {
    const theme = useTheme();
    const { language } = useTranslation();
    const [isFocused, setIsFocused] = useState(false);

    const borderColor = error
      ? theme.danger
      : isFocused
        ? theme.primary
        : theme.border;

    return (
      <View style={styles.container}>
        {label ? (
          <ThemedText type="smallBold" style={styles.label}>
            {label}
          </ThemedText>
        ) : null}

        <View
          style={[
            styles.inputRow,
            { borderColor, backgroundColor: theme.backgroundElement },
          ]}
        >
          {leftAccessory}
          <TextInput
            ref={ref}
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }, style]}
            onFocus={(event) => {
              setIsFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            {...inputProps}
          />
          {rightAccessory}
        </View>

        {error ? (
          <ThemedText type="small" themeColor="danger" style={styles.helper}>
            {translateIfKey(language, error)}
          </ThemedText>
        ) : helperText ? (
          <ThemedText
            type="small"
            themeColor="textSecondary"
            style={styles.helper}
          >
            {helperText}
          </ThemedText>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  label: {
    marginStart: Spacing.half,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.three,
    fontSize: 16,
  },
  helper: {
    marginStart: Spacing.half,
  },
});
