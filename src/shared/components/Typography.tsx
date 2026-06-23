import React from 'react';
import { Text, TextProps } from 'react-native';
import { useTypography } from '../hooks/useTypography';
import { TypeToken } from '../../theme/typography';
import { colors } from '../../theme/colors';

interface TypographyProps extends TextProps {
  /**
   * Any token from the design system's type scale (see theme/typography.ts).
   * 'h1' | 'h2' | 'body' | 'caption' are kept for backward compatibility with
   * existing call sites; new screens can also use 'display' | 'h3' |
   * 'bodyStrong' | 'bodySmall' | 'overline' | 'button'.
   */
  variant?: TypeToken;
  color?: string;
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body',
  color = colors.textHeading,
  align = 'left',
  style,
  children,
  ...props
}) => {
  const typeScale = useTypography();
  const resolved = typeScale[variant] ?? typeScale.body;

  return (
    <Text
      style={[
        {
          fontSize: resolved.fontSize,
          lineHeight: resolved.lineHeight,
          fontWeight: resolved.fontWeight,
          color,
          textAlign: align,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};
