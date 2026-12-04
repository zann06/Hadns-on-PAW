"""env.py — konfigurasi Alembic.

Alembic perlu tahu dua hal:
1. Alamat database (diambil dari .env, bukan ditulis di alembic.ini).
2. Metadata model supaya `--autogenerate` bisa membandingkan model vs tabel.
"""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool

from database import DATABASE_URL, Base
import models  # noqa: F401  (wajib diimpor agar model terdaftar di Base.metadata)

config = context.config

# Isi sqlalchemy.url dari .env supaya password tidak tersimpan di alembic.ini.
config.set_main_option("sqlalchemy.url", DATABASE_URL)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Mode offline: hanya menghasilkan SQL, tanpa koneksi."""
    context.configure(
        url=DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Mode online: terhubung langsung ke database."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
