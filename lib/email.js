import nodemailer from "nodemailer";

export async function sendPriceDropAlert(email, product, oldPrice, newPrice) {
    try {
        const priceOld = Number(oldPrice);
        const priceNew = Number(newPrice);
        
        const priceDrop = priceOld - priceNew;
        const percentageDrop = ((priceDrop / priceOld) * 100).toFixed(0);

        // 1. Created the Transporter ...
        const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: false, // true for 465, false for other ports like 587...
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
        });

        // 2. Define the HTML Email...
        const mailOptions = {
        from: process.env.SENDER_EMAIL, 
        to: email,                    
        subject: `🎉 Price Drop Alert: ${product.name}`,
        html: `
            <!DOCTYPE html>
            <html>
            <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 24px;">Price Drop Alert! 📉</h1>
                </div>
                
                <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
                    
                    ${product.image_url ? `
                        <div style="text-align: center; margin-bottom: 25px;">
                            <img src="${product.image_url}" alt="Product Image" style="max-width: 150px; height: auto; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                        </div>
                    ` : ""}
                    
                    <h2 style="color: #1f2937; margin-top: 0; font-size: 18px; text-align: center;">${product.name}</h2>
                    
                    <div style="background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 15px; margin: 25px 0; border-radius: 8px; text-align: center;">
                        <p style="margin: 0; font-weight: 600;">
                            Item is now ${percentageDrop}% cheaper!
                        </p>
                    </div>
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 30px; border-bottom: 1px solid #e5e7eb; padding-bottom: 20px;">
                        <div style="text-align: center; width: 48%;">
                            <div style="font-size: 12px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em;">Was</div>
                            <div style="font-size: 18px; color: #ef4444; text-decoration: line-through; margin-top: 5px;">
                                ${product.currency} ${priceOld.toLocaleString()}
                            </div>
                        </div>
                        <div style="text-align: center; width: 48%; border-left: 1px solid #e5e7eb;">
                            <div style="font-size: 12px; text-transform: uppercase; color: #6b7280; letter-spacing: 0.05em;">Now</div>
                            <div style="font-size: 24px; color: #10b981; font-weight: bold; margin-top: 5px;">
                                ${product.currency} ${priceNew.toLocaleString()}
                            </div>
                        </div>
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="${product.url}" style="background-color: #10b981; color: white; padding: 14px 35px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block; transition: background-color 0.2s;">
                            Buy Now
                        </a>
                    </div>
                    
                    <p style="text-align: center; margin-top: 30px; color: #9ca3af; font-size: 12px;">
                        You are tracking this product on your dashboard.
                    </p>
                </div>
            </body>
            </html>
        `,
        };

        const info = await transporter.sendMail(mailOptions);

        return { success: true, data: info };

    }
    catch (error) {
        return { success: false, error: error.message };
    }
}