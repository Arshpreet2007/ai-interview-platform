/*
  Warnings:

  - You are about to drop the column `role` on the `InterviewSession` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `InterviewSession` table. All the data in the column will be lost.
  - Added the required column `category` to the `InterviewSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `difficulty` to the `InterviewSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `idealAnswer` to the `Question` table without a default value. This is not possible if the table is not empty.
  - Added the required column `order` to the `Question` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "InterviewSession" DROP COLUMN "role",
DROP COLUMN "type",
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "difficulty" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "idealAnswer" TEXT NOT NULL,
ADD COLUMN     "order" INTEGER NOT NULL;
