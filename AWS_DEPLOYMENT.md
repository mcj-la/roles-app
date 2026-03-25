# Cloud Roles Coverage — AWS Deployment Guide

This guide covers two deployment options depending on your needs.

---

## Option A — S3 + CloudFront (Recommended)

Best for: internal team sharing, fast global CDN, no server to manage, costs ~$0–2/month.

### Prerequisites
- AWS CLI installed and configured (`aws configure`)
- An AWS account with S3 and CloudFront permissions

### Step 1 — Build the app

```bash
cd cloud-roles-coverage
npm install
npm run build
# Output is in the ./dist folder
```

### Step 2 — Create an S3 bucket

```bash
# Replace with your preferred bucket name (must be globally unique)
BUCKET=cloud-roles-coverage-yourname

aws s3 mb s3://$BUCKET --region us-east-1

# Block all public access (CloudFront will serve it, not S3 directly)
aws s3api put-public-access-block \
  --bucket $BUCKET \
  --public-access-block-configuration \
    BlockPublicAcls=true,IgnorePublicAcls=true,\
    BlockPublicPolicy=true,RestrictPublicBuckets=true
```

### Step 3 — Upload the build

```bash
aws s3 sync ./dist s3://$BUCKET --delete
```

### Step 4 — Create a CloudFront distribution

```bash
# Create the distribution and capture the ID
DIST_ID=$(aws cloudfront create-distribution \
  --origin-domain-name $BUCKET.s3.amazonaws.com \
  --default-root-object index.html \
  --query 'Distribution.Id' \
  --output text)

echo "Distribution ID: $DIST_ID"
```

> **Tip:** For a production setup (custom domain, HTTPS, OAC), use the AWS Console or the CloudFormation template below instead — it handles the Origin Access Control policy automatically.

### Step 5 — Get your URL

```bash
aws cloudfront get-distribution \
  --id $DIST_ID \
  --query 'Distribution.DomainName' \
  --output text
# Returns something like: d1abc123xyz.cloudfront.net
```

Share that URL with your team. The app loads in ~1s globally.

### Step 6 — Redeploy after data updates

```bash
# 1. Rebuild
npm run build

# 2. Sync to S3
aws s3 sync ./dist s3://$BUCKET --delete

# 3. Invalidate CloudFront cache so changes appear immediately
aws cloudfront create-invalidation \
  --distribution-id $DIST_ID \
  --paths "/*"
```

---

## Option B — CloudFormation (infrastructure as code, one command)

Save the following as `deploy.yaml`, then run one command to create everything.

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Description: Cloud Roles Coverage - S3 + CloudFront

Resources:

  SiteBucket:
    Type: AWS::S3::Bucket
    Properties:
      BucketEncryption:
        ServerSideEncryptionConfiguration:
          - ServerSideEncryptionByDefault:
              SSEAlgorithm: AES256
      PublicAccessBlockConfiguration:
        BlockPublicAcls: true
        IgnorePublicAcls: true
        BlockPublicPolicy: true
        RestrictPublicBuckets: true

  OriginAccessControl:
    Type: AWS::CloudFront::OriginAccessControl
    Properties:
      OriginAccessControlConfig:
        Name: RolesCoverageOAC
        OriginAccessControlOriginType: s3
        SigningBehavior: always
        SigningProtocol: sigv4

  BucketPolicy:
    Type: AWS::S3::BucketPolicy
    Properties:
      Bucket: !Ref SiteBucket
      PolicyDocument:
        Statement:
          - Effect: Allow
            Principal:
              Service: cloudfront.amazonaws.com
            Action: s3:GetObject
            Resource: !Sub '${SiteBucket.Arn}/*'
            Condition:
              StringEquals:
                AWS:SourceArn: !Sub >-
                  arn:aws:cloudfront::${AWS::AccountId}:distribution/${Distribution}

  Distribution:
    Type: AWS::CloudFront::Distribution
    Properties:
      DistributionConfig:
        Enabled: true
        DefaultRootObject: index.html
        HttpVersion: http2
        Origins:
          - Id: S3Origin
            DomainName: !GetAtt SiteBucket.RegionalDomainName
            OriginAccessControlId: !Ref OriginAccessControl
            S3OriginConfig: {}
        DefaultCacheBehavior:
          TargetOriginId: S3Origin
          ViewerProtocolPolicy: redirect-to-https
          CachePolicyId: 658327ea-f89d-4fab-a63d-7e88639e58f6  # CachingOptimized
          Compress: true
        CustomErrorResponses:
          - ErrorCode: 403
            ResponseCode: 200
            ResponsePagePath: /index.html
          - ErrorCode: 404
            ResponseCode: 200
            ResponsePagePath: /index.html

Outputs:
  URL:
    Value: !Sub 'https://${Distribution.DomainName}'
```

```bash
# Deploy
aws cloudformation deploy \
  --template-file deploy.yaml \
  --stack-name cloud-roles-coverage \
  --region us-east-1

# Get the URL
aws cloudformation describe-stacks \
  --stack-name cloud-roles-coverage \
  --query 'Stacks[0].Outputs[?OutputKey==`URL`].OutputValue' \
  --output text

# Upload files (get bucket name first)
BUCKET=$(aws cloudformation describe-stack-resource \
  --stack-name cloud-roles-coverage \
  --logical-resource-id SiteBucket \
  --query 'StackResourceDetail.PhysicalResourceId' \
  --output text)

aws s3 sync ./dist s3://$BUCKET --delete
```

---

## Access control (restricting to your org)

If this should only be accessible inside your company, add one of these:

### Option 1 — CloudFront + Cognito (username/password)
Add a Lambda@Edge or CloudFront Function on the viewer-request event to validate a JWT from Cognito.

### Option 2 — IP allowlist
In the CloudFormation template, add a `WebACL` with `AWS::WAFv2::WebACL` and an IP set matching your office/VPN CIDR ranges, then associate it with the distribution.

### Option 3 — VPN-only (no public DNS)
Keep the CloudFront distribution but don't share the URL publicly — distribute it internally via Slack/Confluence. No one can find it without the link.

---

## Cost estimate

| Resource | Cost |
|---|---|
| S3 storage (~5 MB build) | < $0.01/month |
| S3 requests (syncs) | < $0.01/month |
| CloudFront (1,000 users/month) | ~$0.10/month |
| CloudFront (10,000 users/month) | ~$0.85/month |
| **Total** | **< $1–2/month** |

---

## Quick-reference cheatsheet

```bash
# First deploy
npm run build
aws s3 sync ./dist s3://YOUR-BUCKET --delete

# Update after data refresh
npm run build
aws s3 sync ./dist s3://YOUR-BUCKET --delete
aws cloudfront create-invalidation --distribution-id YOUR-DIST-ID --paths "/*"
```
