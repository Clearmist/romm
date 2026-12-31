"""Let a ROM be excluded from the gamelist.xml and Pegasus exports

Revision ID: 0180_rom_exclude_from_export
Revises: 0179_drop_rom_user_note_columns
Create Date: 2026-12-30 00:00:00.000000

"""

from alembic import op

from utils.roms_columns import ensure_roms_columns

revision = "0180_rom_exclude_from_export"
down_revision = "0179_drop_rom_user_note_columns"
branch_labels = None
depends_on = None


def upgrade() -> None:
    ensure_roms_columns(op.get_bind())


def downgrade() -> None:
    op.drop_column("roms", "exclude_from_export", if_exists=True)
