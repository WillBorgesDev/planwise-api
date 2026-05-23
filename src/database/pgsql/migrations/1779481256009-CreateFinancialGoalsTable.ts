import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFinancialGoalsTable1779481256009 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'financial_goals',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'gen_random_uuid()' },
          { name: 'group_id', type: 'uuid', isNullable: false },
          { name: 'name', type: 'varchar', length: '120', isNullable: false },
          { name: 'description', type: 'text', isNullable: true },
          { name: 'target_amount', type: 'decimal', precision: 12, scale: 2, isNullable: false },
          { name: 'current_amount', type: 'decimal', precision: 12, scale: 2, default: 0 },
          { name: 'deadline', type: 'date', isNullable: true },
          { name: 'is_achieved', type: 'boolean', default: false },
          { name: 'created_at', type: 'timestamp', default: 'now()' },
          { name: 'updated_at', type: 'timestamp', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'financial_goals',
      new TableForeignKey({
        columnNames: ['group_id'],
        referencedTableName: 'groups',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('financial_goals');
  }
}
