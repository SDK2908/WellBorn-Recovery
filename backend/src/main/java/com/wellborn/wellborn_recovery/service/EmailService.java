package com.wellborn.wellborn_recovery.service;

import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class EmailService {

    @Value("${resend.api.key}")
    private String apiKey;

    @Value("${doctor.alert.email}")
    private String doctorEmail;

    public void sendRedFlagAlert(String message) {

        OkHttpClient client = new OkHttpClient();

        String json = """
        {
          "from": "onboarding@resend.dev",
          "to": ["%s"],
          "subject": "WellBorn Red Flag Alert",
          "text": "%s"
        }
        """
                .formatted(
                        doctorEmail,
                        message
                );

        RequestBody body = RequestBody.create(
                json,
                MediaType.parse(
                        "application/json"
                )
        );

        Request request =
                new Request.Builder()
                        .url(
                                "https://api.resend.com/emails"
                        )
                        .post(body)
                        .addHeader(
                                "Authorization",
                                "Bearer " + apiKey
                        )
                        .addHeader(
                                "Content-Type",
                                "application/json"
                        )
                        .build();

        try (
                Response response =
                        client.newCall(
                                request
                        ).execute()
        ) {

            System.out.println(
                    response.body().string()
            );

        } catch (IOException e) {

            e.printStackTrace();
        }
    }

    public void sendDoctorCredentials(
            String email,
            String username,
            String password

    ) {
        System.out.println("ABOUT TO SEND EMAIL");

        OkHttpClient client =
                new OkHttpClient();

        String message =
                "Welcome to WellBorn Recovery!\\n\\n" +
                        "Your account has been created.\\n\\n" +
                        "Username: " + username + "\\n" +
                        "Temporary Password: " + password + "\\n\\n" +
                        "Please log in and change your password.\\n\\n" +
                        "Regards,\\n" +
                        "WellBorn Team";

        String json = """
{
  "from": "onboarding@resend.dev",
  "to": ["%s"],
  "subject": "Welcome to WellBorn Recovery",
  "text": "%s"
}
""".formatted(email, message);

        System.out.println(json);

        RequestBody body =
                RequestBody.create(
                        json,
                        MediaType.parse(
                                "application/json"
                        )
                );

        Request request =
                new Request.Builder()
                        .url(
                                "https://api.resend.com/emails"
                        )
                        .post(body)
                        .addHeader(
                                "Authorization",
                                "Bearer " + apiKey
                        )
                        .addHeader(
                                "Content-Type",
                                "application/json"
                        )
                        .build();

        try (
                Response response =
                        client.newCall(
                                request
                        ).execute()
        ) {

            String result = response.body().string();

            System.out.println("RESEND RESPONSE:");
            System.out.println(result);

        } catch (IOException e) {

            e.printStackTrace();
        }
    }
}