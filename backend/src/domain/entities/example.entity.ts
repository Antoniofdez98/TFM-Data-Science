// Domain entities go here
// Example: User, Product, Order, etc.
// These should be framework-agnostic pure TypeScript classes

export class ExampleEntity {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly createdAt: Date,
  ) {}
}
