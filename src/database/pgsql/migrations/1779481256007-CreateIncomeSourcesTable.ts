import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateIncomeSourcesTable1779481256007 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'income_sources',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'gen_random_uuid()' },
          { name: 'budget_id', type: 'uuid', isNullable: false },
          { name: 'name', type: 'varchar', length: '120', isNullable: false },
          { name: 'amount', type: 'decimal', precision: 12, scale: 2, isNullable: false },
          { name: 'type', type: 'enum', enum: ['fixed', 'variable'], default: "'fixed'" },
          { name: 'contributor_id', type: 'uuid', isNullable: true },
          { name: 'created_at', type: 'timestamp', default: 'now()' },
          { name: 'updated_at', type: 'timestamp', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'income_sources',
      new TableForeignKey({
        columnNames: ['budget_id'],
        referencedTableName: 'monthly_budgets',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'income_sources',
      new TableForeignKey({
        columnNames: ['contributor_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('income_sources');
  }
}
