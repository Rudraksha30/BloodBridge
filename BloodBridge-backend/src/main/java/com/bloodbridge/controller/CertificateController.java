package com.bloodbridge.controller;

import java.nio.file.Path;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bloodbridge.entity.Certificate;
import com.bloodbridge.service.CertificateDownloadService;
import com.bloodbridge.service.CertificatePdfService;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

	private final CertificateDownloadService certificateDownloadService;
	private final CertificatePdfService certificatePdfService;

	public CertificateController(CertificateDownloadService certificateDownloadService,
			CertificatePdfService certificatePdfService) {

		this.certificateDownloadService = certificateDownloadService;
		this.certificatePdfService = certificatePdfService;
	}

	// Donor: Download an owned certificate.
	@GetMapping("/{certificateId}/download")
	public ResponseEntity<Resource> downloadCertificate(@AuthenticationPrincipal Jwt jwt,
			@PathVariable Long certificateId) {

		Certificate certificate = certificateDownloadService.getCertificateForDownload(jwt.getSubject(), certificateId);

		Path filePath = certificatePdfService.getCertificatePath(certificate.getFilePath());

		Resource resource = new FileSystemResource(filePath);

		String downloadName = "BloodBridge-Certificate-" + certificate.getCertificateNumber() + ".pdf";

		return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF).header(HttpHeaders.CONTENT_DISPOSITION,
				ContentDisposition.attachment().filename(downloadName).build().toString()).body(resource);
	}
}
