import { IsNotEmpty, IsNumber, IsString } from "class-validator"

export class CreatePaymentDto {

    @IsNumber()
    billing_id:number

    @IsString()
    @IsNotEmpty()
    payment_proof:string


    status:string


    verified_by:number
    
    
    verified_at:string
}
