-- CreateTable
CREATE TABLE "cart_sync_operations" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "operation_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cart_sync_operations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cart_sync_operations_user_id_created_at_idx" ON "cart_sync_operations"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "cart_sync_operations_user_id_operation_id_key" ON "cart_sync_operations"("user_id", "operation_id");

-- AddForeignKey
ALTER TABLE "cart_sync_operations" ADD CONSTRAINT "cart_sync_operations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
