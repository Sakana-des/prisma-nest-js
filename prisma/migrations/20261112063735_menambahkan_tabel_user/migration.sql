/*
  Warnings:

  - Made the column `unit` on table `ingredients` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "ingredients" ALTER COLUMN "unit" SET NOT NULL;

-- AlterTable
ALTER TABLE "recipes" ADD COLUMN     "imagePath" TEXT;
