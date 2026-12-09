package com.bloodbridge.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class CertificatePdfService {

	@Value("${app.certificates.storage-dir:uploads/certificates}")
	private String storageDirectory;

	public String generateCertificate(String certificateNumber, String donorName, String hospitalName,
			String bloodGroup, LocalDate donationDate, LocalDateTime issuedAt) {

		try {
			Path directory = Paths.get(storageDirectory).toAbsolutePath().normalize();

			Files.createDirectories(directory);

			String fileName = UUID.randomUUID() + ".pdf";
			Path filePath = directory.resolve(fileName);

			try (PDDocument document = new PDDocument()) {

				PDPage page = new PDPage(PDRectangle.A4);
				document.addPage(page);

				try (PDPageContentStream content = new PDPageContentStream(document, page)) {

					PDType1Font regular = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

					PDType1Font bold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);

					float pageWidth = page.getMediaBox().getWidth();
					float pageHeight = page.getMediaBox().getHeight();

					// Outer border
					content.setLineWidth(3);
					content.addRect(30, 30, pageWidth - 60, pageHeight - 60);
					content.stroke();

					// Inner border
					content.setLineWidth(1);
					content.addRect(40, 40, pageWidth - 80, pageHeight - 80);
					content.stroke();

					// Main heading
					drawCenteredText(content, bold, 28, "BLOODBRIDGE", pageWidth, 680);

					drawCenteredText(content, regular, 13, "Connecting Hospitals. Empowering Donors. Saving Lives.",
							pageWidth, 650);

					drawCenteredText(content, bold, 25, "CERTIFICATE OF APPRECIATION", pageWidth, 575);

					drawCenteredText(content, regular, 14, "This certificate is proudly presented to", pageWidth, 520);

					drawCenteredText(content, bold, 25, donorName, pageWidth, 475);

					drawCenteredText(content, regular, 14, "In recognition of your contribution through a", pageWidth,
							425);

					drawCenteredText(content, regular, 14, "verified blood donation recorded on BloodBridge.",
							pageWidth, 402);

					drawLeftText(content, bold, 13, "Donation Details", 100, 345);

					drawLeftText(content, regular, 12, "Blood Group: " + bloodGroup, 100, 315);

					drawLeftText(content, regular, 12, "Hospital: " + hospitalName, 100, 290);

					drawLeftText(content, regular, 12,
							"Donation Date: " + donationDate.format(DateTimeFormatter.ofPattern("dd MMM yyyy")), 100,
							265);

					drawLeftText(content, regular, 10, "Certificate Number: " + certificateNumber, 100, 220);

					drawLeftText(content, regular, 10,
							"Issued On: " + issuedAt.format(DateTimeFormatter.ofPattern("dd MMM yyyy")), 100, 200);

					drawCenteredText(content, bold, 12, "Thank you for helping save lives!", pageWidth, 130);

					drawCenteredText(content, regular, 9, "BloodBridge | Verified Donation Record", pageWidth, 100);
				}

				document.save(filePath.toFile());
			}

			// Store only the filename in the database.
			return fileName;

		} catch (IOException exception) {
			throw new RuntimeException("Unable to generate donation certificate PDF.", exception);
		}
	}

	public Path getCertificatePath(String fileName) {

		Path directory = Paths.get(storageDirectory).toAbsolutePath().normalize();
		Path filePath = directory.resolve(fileName).normalize();

		if (!filePath.startsWith(directory)) {
			throw new IllegalArgumentException("Invalid certificate file path.");
		}

		return filePath;
	}

	private void drawCenteredText(PDPageContentStream content, PDType1Font font, float fontSize, String text,
			float pageWidth, float y) throws IOException {

		text = sanitize(text);

		float textWidth = font.getStringWidth(text) / 1000 * fontSize;
		float x = (pageWidth - textWidth) / 2;

		content.beginText();
		content.setFont(font, fontSize);
		content.newLineAtOffset(x, y);
		content.showText(text);
		content.endText();
	}

	private void drawLeftText(PDPageContentStream content, PDType1Font font, float fontSize, String text, float x,
			float y) throws IOException {

		text = sanitize(text);

		content.beginText();
		content.setFont(font, fontSize);
		content.newLineAtOffset(x, y);
		content.showText(text);
		content.endText();
	}

	private String sanitize(String text) {

		if (text == null) {
			return "";
		}

		// PDFBox standard Helvetica supports WinAnsi characters,
		// not every Unicode character.
		return text.replaceAll("[^\\x20-\\xFF]", "?");
	}
}