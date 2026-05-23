import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateExpenseItemsTable1779481256008 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'expense_items',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'gen_random_uuid()' },
          { name: 'budget_id', type: 'uuid', isNullable: false },
          { name: 'name', type: 'varchar', length: '120', isNullable: false },
          { name: 'amount', type: 'decimal', precision: 12, scale: 2, isNullable: false },
          { name: 'category_id', type: 'uuid', isNullable: true },
          { name: 'is_paid', type: 'boolean', default: false },
          { name: 'due_date', type: 'date', isNullable: true },
          { name: 'paid_at', type: 'timestamp', isNullable: true },
          { name: 'notes', type: 'text', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'now()' },
          { name: 'updated_at', type: 'timestamp', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'expense_items',
      new TableForeignKey({
        columnNames: ['budget_id'],
        referencedTableName: 'monthly_budgets',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'expense_items',
      new TableForeignKey({
        columnNames: ['category_id'],
        referencedTableName: 'categories',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('expense_items');
  }
}
