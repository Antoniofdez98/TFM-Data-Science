// Value objects go here
// These are immutable objects defined by their attributes
// Example: Email, Money, DateRange, etc.

export class ExampleValueObject {
  constructor(public readonly value: string) {
    this.validate(value);
  }

  private validate(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error('Value cannot be empty');
    }
  }

  equals(other: ExampleValueObject): boolean {
    return this.value === other.value;
  }
}
