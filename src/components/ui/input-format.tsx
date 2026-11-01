
import React from 'react'
import { InputAttributes, NumericFormat } from 'react-number-format';
type InputFormatProps = {
  customInput: React.ComponentType<InputAttributes> | undefined;
  isPercent: boolean;
  field: {
    value: number | string | undefined;
    onChange: (value: number) => void;
  };
}

const InputFormatCurrency = ({ customInput, isPercent, field }: InputFormatProps) => {

  return (
    <NumericFormat
      customInput={customInput}
      thousandSeparator={isPercent ? false : '.'}
      decimalSeparator=","
      allowNegative={false}
      isAllowed={(values) => {
        if (isPercent) {
          return values.floatValue === undefined || values.floatValue <= 100;
        }
        return true;
      }}
      placeholder={
        isPercent ? 'VD: 20 (%)' : 'VD: 50.000 (đ)'
      }
      value={field.value === 0 ? '' : field.value}
      onValueChange={(values) => {
        field.onChange(values.floatValue ?? 0);
      }}
    />

  )
}

export default InputFormatCurrency